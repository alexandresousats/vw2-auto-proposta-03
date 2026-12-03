<?php

namespace App\Support;

use App\Models\SiteGlobal;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Cliente mínimo da Google Analytics Data API (GA4), sem SDK.
 *
 * Autentica com uma conta de serviço (JSON colado no admin, guardado
 * criptografado em site_globals) assinando um JWT com openssl. Funciona em
 * hospedagem compartilhada: só precisa de HTTPS de saída e da extensão openssl.
 */
class GoogleAnalytics
{
    public const GLOBAL_SLUG = 'analytics';

    private const SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';

    private const API = 'https://analyticsdata.googleapis.com/v1beta';

    /** Minutos que um relatório fica em cache (a cota da API é por hora). */
    private const REPORT_TTL = 15;

    /** @return array{measurementId: ?string, propertyId: ?string, credentials: ?array} */
    public static function settings(): array
    {
        $data = SiteGlobal::get(self::GLOBAL_SLUG);

        return [
            'measurementId' => filled($data['measurementId'] ?? null) ? trim($data['measurementId']) : null,
            'propertyId' => filled($data['propertyId'] ?? null) ? trim($data['propertyId']) : null,
            'credentials' => self::decryptCredentials($data['credentials'] ?? null),
        ];
    }

    public static function encryptCredentials(string $json): string
    {
        return Crypt::encryptString($json);
    }

    public static function decryptCredentials(?string $encrypted): ?array
    {
        if (blank($encrypted)) {
            return null;
        }

        try {
            $decoded = json_decode(Crypt::decryptString($encrypted), true);
        } catch (DecryptException) {
            return null;
        }

        return is_array($decoded) ? $decoded : null;
    }

    /** Valida o JSON de uma conta de serviço e devolve a mensagem de erro, ou null se estiver certo. */
    public static function credentialsError(string $json): ?string
    {
        $data = json_decode($json, true);

        if (! is_array($data)) {
            return 'Não é um JSON válido.';
        }
        if (($data['type'] ?? null) !== 'service_account') {
            return 'O JSON precisa ser de uma conta de serviço ("type": "service_account").';
        }
        if (blank($data['client_email'] ?? null) || blank($data['private_key'] ?? null)) {
            return 'Faltam "client_email" ou "private_key" no JSON.';
        }
        if (! openssl_pkey_get_private($data['private_key'])) {
            return 'A "private_key" do JSON não pôde ser lida.';
        }

        return null;
    }

    public static function isReportingConfigured(): bool
    {
        $s = self::settings();

        return filled($s['propertyId']) && filled($s['credentials']);
    }

    /**
     * Roda um relatório (properties.runReport). Cacheado por REPORT_TTL minutos.
     *
     * @param  array<string, mixed>  $body
     * @return array<string, mixed>
     */
    public static function report(array $body, bool $fresh = false): array
    {
        return self::cached('report', $body, $fresh, fn ($s) => self::post("properties/{$s['propertyId']}:runReport", $body, $s));
    }

    /**
     * Relatório em tempo real (últimos 30 minutos). Cache curto.
     *
     * @param  array<string, mixed>  $body
     * @return array<string, mixed>
     */
    public static function realtime(array $body, bool $fresh = false): array
    {
        return self::cached('realtime', $body, $fresh, fn ($s) => self::post("properties/{$s['propertyId']}:runRealtimeReport", $body, $s), 1);
    }

    /** Apaga o cache dos relatórios (botão “Atualizar”). */
    public static function flush(): void
    {
        Cache::put('ga:generation', (int) Cache::get('ga:generation', 0) + 1);
    }

    /** Testa as credenciais com um relatório mínimo; devolve a mensagem de erro ou null. */
    public static function test(): ?string
    {
        try {
            self::report([
                'dateRanges' => [['startDate' => '7daysAgo', 'endDate' => 'today']],
                'metrics' => [['name' => 'activeUsers']],
            ], fresh: true);

            return null;
        } catch (RuntimeException $e) {
            return $e->getMessage();
        }
    }

    // ------------------------------------------------------------------

    private static function cached(string $kind, array $body, bool $fresh, callable $run, int $minutes = self::REPORT_TTL): array
    {
        $settings = self::settings();

        if (blank($settings['propertyId']) || blank($settings['credentials'])) {
            throw new RuntimeException('O Google Analytics ainda não está configurado.');
        }

        $key = 'ga:'.Cache::get('ga:generation', 0).":{$kind}:".md5($settings['propertyId'].json_encode($body));

        if ($fresh) {
            Cache::forget($key);
        }

        return Cache::remember($key, now()->addMinutes($minutes), fn () => $run($settings));
    }

    private static function post(string $path, array $body, array $settings): array
    {
        $response = Http::withToken(self::accessToken($settings['credentials']))
            ->acceptJson()
            ->timeout(20)
            ->post(self::API.'/'.$path, $body);

        if ($response->failed()) {
            $message = $response->json('error.message') ?: "Erro {$response->status()} na API do Google Analytics.";

            if ($response->status() === 403) {
                $message = 'Sem acesso à propriedade. Adicione '.($settings['credentials']['client_email'] ?? 'a conta de serviço')
                    .' como Leitor em Administrador → Gerenciamento de acesso à propriedade no GA4, e confira se a Google Analytics Data API está ativada no projeto do Google Cloud. ('.$message.')';
            }

            throw new RuntimeException($message);
        }

        return $response->json() ?? [];
    }

    private static function accessToken(array $credentials): string
    {
        $cacheKey = 'ga:token:'.md5($credentials['client_email'] ?? '');

        return Cache::remember($cacheKey, now()->addMinutes(50), function () use ($credentials) {
            $now = time();
            $segments = [
                self::base64Url(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])),
                self::base64Url(json_encode([
                    'iss' => $credentials['client_email'],
                    'scope' => self::SCOPE,
                    'aud' => $credentials['token_uri'] ?? 'https://oauth2.googleapis.com/token',
                    'iat' => $now,
                    'exp' => $now + 3600,
                ])),
            ];

            $key = openssl_pkey_get_private($credentials['private_key'] ?? '');
            if (! $key || ! openssl_sign(implode('.', $segments), $signature, $key, OPENSSL_ALGO_SHA256)) {
                throw new RuntimeException('Não foi possível assinar o token com a chave da conta de serviço.');
            }
            $segments[] = self::base64Url($signature);

            $response = Http::asForm()->timeout(15)->post($credentials['token_uri'] ?? 'https://oauth2.googleapis.com/token', [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => implode('.', $segments),
            ]);

            if ($response->failed() || blank($response->json('access_token'))) {
                throw new RuntimeException('O Google recusou a conta de serviço: '.($response->json('error_description') ?: $response->json('error') ?: "erro {$response->status()}").'.');
            }

            return $response->json('access_token');
        });
    }

    private static function base64Url(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}

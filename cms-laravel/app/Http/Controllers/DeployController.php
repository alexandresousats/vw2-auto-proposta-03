<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Artisan;

/**
 * Roda os comandos de deploy pelo navegador, para hospedagem sem SSH.
 * Só responde quando DEPLOY_TOKEN tem 32+ caracteres e confere; apague o
 * token do .env depois de usar.
 */
class DeployController extends Controller
{
    public function __invoke(string $token): Response
    {
        $expected = (string) config('cms.deploy_token');

        abort_unless(strlen($expected) >= 32 && hash_equals($expected, $token), 404);

        @set_time_limit(300);

        $log = [];
        $ok = $this->run('migrate', ['--force' => true], $log);

        if ($ok && User::query()->doesntExist()) {
            // Primeiro deploy: cria o admin (ADMIN_EMAIL / ADMIN_PASSWORD) e o conteúdo inicial.
            $ok = $this->run('db:seed', ['--force' => true], $log);
        }

        // Sem config:cache: ele recria o app sem a pasta pública da Hostinger.
        $ok = $ok && $this->run('optimize:clear', [], $log);
        $ok = $ok && $this->run('view:cache', [], $log);

        $log[] = $ok ? 'Deploy concluído. Apague DEPLOY_TOKEN do .env.' : 'Deploy parou com erro.';

        return response(implode("\n", $log), $ok ? 200 : 500)
            ->header('Content-Type', 'text/plain; charset=utf-8')
            ->header('Cache-Control', 'no-store');
    }

    /** @param  array<int, string>  $log */
    private function run(string $command, array $args, array &$log): bool
    {
        try {
            $code = Artisan::call($command, $args);
            $log[] = "$ {$command}\n".trim(Artisan::output())."\n";

            return $code === 0;
        } catch (\Throwable $e) {
            $log[] = "$ {$command}\nERRO: {$e->getMessage()}\n";

            return false;
        }
    }
}

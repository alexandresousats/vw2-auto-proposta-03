<?php

namespace App\Support;

use App\Models\SiteGlobal;
use Illuminate\Support\Carbon;

/**
 * Política de Privacidade, Política de Cookies e aviso de cookies (LGPD, Lei 13.709/2018).
 *
 * Os textos são Markdown editável no admin, com marcadores {{...}} trocados pelos dados
 * da empresa. Uma linha cujo marcador está vazio é removida, para o site nunca mostrar
 * "CNPJ: " sem valor. Os modelos abaixo são um ponto de partida: precisam de revisão jurídica.
 */
class LegalTexts
{
    public const GLOBAL_SLUG = 'legal';

    /** Versão do aviso: ao mudar, o site pede o consentimento de novo. */
    public const CONSENT_VERSION = 1;

    public const PLACEHOLDERS = [
        '{{empresa}}' => 'company',
        '{{cnpj}}' => 'cnpj',
        '{{endereco}}' => 'address',
        '{{encarregado}}' => 'dpoName',
        '{{email_encarregado}}' => 'dpoEmail',
        '{{atualizado_em}}' => 'updatedAt',
    ];

    /** @return array<string, mixed> */
    public static function data(): array
    {
        return SiteGlobal::get(self::GLOBAL_SLUG) ?: self::defaults();
    }

    /** @return array{privacy: string, cookies: string, banner: string, updatedAt: ?string, version: int, contactEmail: ?string} */
    public static function forSite(): array
    {
        $data = self::data();
        $values = collect(self::PLACEHOLDERS)->mapWithKeys(fn ($field, $tag) => [$tag => self::value($data, $field)])->all();

        return [
            'privacy' => self::fill($data['privacy'] ?? '', $values),
            'cookies' => self::fill($data['cookies'] ?? '', $values),
            'banner' => self::fill($data['banner'] ?? '', $values),
            'updatedAt' => $values['{{atualizado_em}}'] ?: null,
            'version' => (int) ($data['consentVersion'] ?? self::CONSENT_VERSION),
            'contactEmail' => $values['{{email_encarregado}}'] ?: null,
        ];
    }

    /** Campos obrigatórios pela LGPD (art. 9º e 41) que ainda estão vazios. */
    public static function missing(array $data): array
    {
        return collect(['company' => 'razão social', 'cnpj' => 'CNPJ', 'address' => 'endereço', 'dpoEmail' => 'e-mail do encarregado'])
            ->filter(fn ($label, $field) => blank($data[$field] ?? null))
            ->values()
            ->all();
    }

    private static function value(array $data, string $field): string
    {
        $value = trim((string) ($data[$field] ?? ''));

        if ($field === 'updatedAt' && $value !== '') {
            return rescue(fn () => Carbon::parse($value)->translatedFormat('d \d\e F \d\e Y'), $value, report: false);
        }

        return $value;
    }

    private static function fill(string $markdown, array $values): string
    {
        $lines = preg_split('/\R/', $markdown);

        $kept = array_filter($lines, function (string $line) use ($values) {
            foreach ($values as $tag => $value) {
                if ($value === '' && str_contains($line, $tag)) {
                    return false;
                }
            }

            return true;
        });

        return trim(strtr(implode("\n", $kept), $values));
    }

    /** @return array<string, mixed> */
    public static function defaults(): array
    {
        return [
            'company' => 'VW2 Digital',
            'cnpj' => '',
            'address' => '',
            'dpoName' => '',
            'dpoEmail' => 'contato@vw2digital.com.br',
            'updatedAt' => now()->toDateString(),
            'consentVersion' => self::CONSENT_VERSION,
            'banner' => 'Usamos cookies necessários para o site funcionar e, com a sua permissão, cookies de estatística (Google Analytics) e de vídeos incorporados (YouTube/Vimeo). Você pode aceitar, recusar ou escolher por categoria.',
            'privacy' => self::privacyTemplate(),
            'cookies' => self::cookiesTemplate(),
        ];
    }

    private static function privacyTemplate(): string
    {
        return <<<'MD'
Esta política explica como **{{empresa}}** trata os dados pessoais de quem visita este site ou pede uma proposta, conforme a Lei Geral de Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018).

Última atualização: {{atualizado_em}}.

## 1. Quem é o controlador

- **Controlador:** {{empresa}}
- **CNPJ:** {{cnpj}}
- **Endereço:** {{endereco}}
- **Encarregado pelo tratamento de dados (DPO):** {{encarregado}}
- **Contato para assuntos de privacidade:** {{email_encarregado}}

## 2. Quais dados coletamos

**Quando você pede uma proposta**, pelo formulário do site: nome, e-mail, WhatsApp, empresa, site (opcional), mensagem (opcional) e os serviços de interesse.

**Quando você abre uma proposta enviada por nós**, pelo link com senha: registramos que a proposta foi aberta e a sua resposta (aceite ou recusa).

**Quando você navega, só se você permitir** no aviso de cookies: dados de uso coletados pelo Google Analytics, como páginas visitadas, origem da visita, tipo de dispositivo e navegador, e localização aproximada (cidade), derivada do endereço IP.

**Dados técnicos necessários**, guardados no seu próprio navegador: sua escolha sobre cookies, os serviços que você selecionou para a proposta e uma cópia temporária do conteúdo do site. Detalhes na [Política de Cookies](/cookies).

Não pedimos dados sensíveis (art. 5º, II) e o site não é destinado a menores de 18 anos.

## 3. Para que usamos e com qual base legal

- **Preparar e enviar a proposta e conversar sobre ela:** procedimentos preliminares a um contrato, a seu pedido (art. 7º, V).
- **Manter o histórico comercial e responder a dúvidas futuras:** legítimo interesse (art. 7º, IX). Você pode se opor a qualquer momento.
- **Medir o uso do site e melhorar o conteúdo (Google Analytics):** consentimento (art. 7º, I), dado no aviso de cookies e revogável quando quiser.
- **Exibir vídeos incorporados (YouTube/Vimeo):** consentimento (art. 7º, I).
- **Cumprir obrigações legais e regulatórias e exercer direitos em processos:** art. 7º, II e VI.

Não vendemos dados pessoais e não os usamos para decisões automatizadas.

## 4. Com quem compartilhamos

Só com quem é necessário para as finalidades acima:

- **Provedores de hospedagem e infraestrutura** do site e do sistema de propostas;
- **Google** (Google Analytics e Google Fonts), apenas com o seu consentimento no caso do Analytics;
- **YouTube (Google) e Vimeo**, se você permitir os vídeos incorporados;
- **Autoridades públicas**, quando houver obrigação legal ou ordem judicial.

## 5. Transferência internacional

Alguns desses fornecedores, como o Google, podem processar dados em servidores fora do Brasil. Nesses casos a transferência segue o art. 33 da LGPD, com base em cláusulas contratuais e nas garantias oferecidas pelos fornecedores.

## 6. Por quanto tempo guardamos

- **Pedidos de proposta e propostas:** pelo tempo da relação comercial e por até 5 anos depois do último contato, para defesa em eventuais processos, salvo prazo legal maior.
- **Dados do Google Analytics:** 14 meses, prazo configurado na propriedade.
- **Dados guardados no seu navegador:** conforme a [Política de Cookies](/cookies).

Depois desses prazos, os dados são eliminados ou anonimizados.

## 7. Seus direitos

Pelo art. 18 da LGPD, você pode pedir a qualquer momento:

- confirmação de que tratamos seus dados e acesso a eles;
- correção de dados incompletos, inexatos ou desatualizados;
- anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade com a lei;
- portabilidade dos dados a outro fornecedor;
- eliminação dos dados tratados com base no consentimento;
- informação sobre com quem compartilhamos seus dados;
- informação sobre a possibilidade de não consentir e suas consequências;
- revogação do consentimento;
- oposição a um tratamento feito com base no legítimo interesse.

Para exercer qualquer direito, escreva para **{{email_encarregado}}**. Respondemos em até 15 dias. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD), em gov.br/anpd.

## 8. Segurança

Usamos medidas técnicas e administrativas para proteger os dados contra acesso não autorizado, perda ou alteração (art. 46): conexão criptografada (HTTPS), acesso restrito ao sistema por senha e propostas abertas apenas por link com senha. Se houver um incidente de segurança com risco relevante, avisaremos você e a ANPD (art. 48).

## 9. Cookies

Usamos cookies e tecnologias parecidas. Veja quais são e como gerenciá-los na [Política de Cookies](/cookies).

## 10. Mudanças nesta política

Podemos atualizar esta política. A data da última atualização fica no topo. Se uma mudança exigir novo consentimento, pediremos de novo.
MD;
    }

    private static function cookiesTemplate(): string
    {
        return <<<'MD'
Cookies são pequenos arquivos que um site guarda no seu navegador. Tecnologias parecidas, como o armazenamento local (localStorage e sessionStorage), funcionam da mesma forma. Esta política explica quais o site de **{{empresa}}** usa e como você controla cada uma.

Última atualização: {{atualizado_em}}.

## Como você escolhe

No primeiro acesso, um aviso pede sua escolha. Só os itens **necessários** funcionam antes disso. Recusar é tão fácil quanto aceitar, e você pode mudar de ideia a qualquer momento pelo link **Preferências de cookies**, no rodapé do site. Sua escolha vale por 12 meses; depois disso perguntamos de novo.

Você também pode apagar ou bloquear cookies nas configurações do seu navegador. Bloquear os necessários pode fazer partes do site pararem de funcionar.

## 1. Necessários (sempre ativos)

Fazem o site funcionar e não exigem consentimento (art. 7º, V e IX da LGPD). Ficam só no seu navegador.

- **vw2-consent** (localStorage, 12 meses): guarda a sua escolha sobre cookies.
- **nexo-proposal-selection** (localStorage, até você limpar): guarda os serviços que você selecionou para a proposta.
- **Cache de conteúdo**, chaves que começam com vw2: (sessionStorage, até fechar a aba): cópia temporária do conteúdo do site, para carregar mais rápido.
- **Acesso à proposta** (sessionStorage, até fechar a aba): lembra que você já digitou a senha de uma proposta.

## 2. Estatísticas (opcional)

Só funcionam se você permitir. Ajudam a entender como o site é usado, sempre de forma agregada.

- **_ga** (Google Analytics, 2 anos): distingue visitantes.
- **_ga_<ID>** (Google Analytics, 2 anos): mantém o estado da sessão.

Fornecedor: Google LLC. Saiba mais em policies.google.com/privacy.

## 3. Mídia incorporada (opcional)

O vídeo da página inicial vem do YouTube ou do Vimeo. Esses serviços gravam cookies próprios quando o vídeo carrega, por isso ele só aparece se você permitir.

- **YouTube** (Google): por exemplo YSC (sessão), VISITOR_INFO1_LIVE (6 meses) e PREF (8 meses).
- **Vimeo**: por exemplo vuid (2 anos).

## 4. Fontes

As fontes do site são carregadas do Google Fonts. Para isso, seu navegador envia ao Google o endereço IP e dados técnicos da requisição. O Google Fonts não grava cookies.

## Dúvidas

Escreva para **{{email_encarregado}}**. Para saber como tratamos seus dados de forma geral, veja a [Política de Privacidade](/privacidade).
MD;
    }
}

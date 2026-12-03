<?php

namespace App\Filament\Pages;

use App\Models\SiteGlobal;
use App\Support\GoogleAnalytics;
use Closure;
use Filament\Actions\Action;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Text;

class EditAnalytics extends GlobalPage
{
    protected static ?string $slug = 'sistema/google-analytics';

    protected static ?string $title = 'Google Analytics';

    protected static ?string $navigationLabel = 'Google Analytics';

    protected static string | \BackedEnum | null $navigationIcon = 'heroicon-o-chart-pie';

    protected static string | \UnitEnum | null $navigationGroup = 'Sistema';

    protected static ?int $navigationSort = 1;

    public function getSubheading(): ?string
    {
        return 'Rastreamento do site e leitura dos relatórios na página Analytics.';
    }

    public static function globalSlug(): string
    {
        return GoogleAnalytics::GLOBAL_SLUG;
    }

    public function mount(): void
    {
        $saved = SiteGlobal::get(static::globalSlug());

        // A chave da conta de serviço nunca volta para o formulário.
        $this->form->fill([
            'measurementId' => $saved['measurementId'] ?? null,
            'propertyId' => $saved['propertyId'] ?? null,
            'credentials' => null,
        ]);
    }

    public function save(): void
    {
        $data = $this->form->getState();
        $saved = SiteGlobal::get(static::globalSlug());

        SiteGlobal::put(static::globalSlug(), [
            'measurementId' => filled($data['measurementId']) ? strtoupper(trim($data['measurementId'])) : null,
            'propertyId' => filled($data['propertyId']) ? trim($data['propertyId']) : null,
            // Vazio = mantém a chave já salva.
            'credentials' => filled($data['credentials'])
                ? GoogleAnalytics::encryptCredentials(trim($data['credentials']))
                : ($saved['credentials'] ?? null),
        ]);

        GoogleAnalytics::flush();
        $this->form->fill([...$data, 'credentials' => null]);

        Notification::make()
            ->success()
            ->title('Salvo')
            ->body('O site passa a usar o novo ID ao ser recarregado.')
            ->send();
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('test')
                ->label('Testar conexão')
                ->icon('heroicon-m-signal')
                ->color('gray')
                ->disabled(fn () => ! GoogleAnalytics::isReportingConfigured())
                ->action(function () {
                    $error = GoogleAnalytics::test();

                    $error
                        ? Notification::make()->danger()->title('Não conectou')->body($error)->persistent()->send()
                        : Notification::make()->success()->title('Conectado')->body('Os relatórios do GA4 estão chegando.')->send();
                }),
            Action::make('openAnalytics')
                ->label('Abrir Analytics')
                ->icon('heroicon-m-arrow-right')
                ->color('gray')
                ->url(fn () => Analytics::getUrl()),
        ];
    }

    protected function fields(): array
    {
        $clientEmail = GoogleAnalytics::settings()['credentials']['client_email'] ?? null;

        return [
            Section::make('Rastreamento do site')->icon('heroicon-o-cursor-arrow-rays')
                ->description('Envia visitas e eventos do site para o GA4.')
                ->schema([
                    TextInput::make('measurementId')->label('ID da métrica')
                        ->placeholder('G-XXXXXXXXXX')
                        ->regex('/^\s*G-[A-Z0-9]{4,}\s*$/i')
                        ->validationMessages(['regex' => 'Use o formato G-XXXXXXXXXX.'])
                        ->helperText('No GA4: Administrador → Fluxos de dados → seu site → ID da métrica. Vazio desliga o rastreamento.'),
                ]),
            Section::make('Relatórios no admin')->icon('heroicon-o-chart-bar')
                ->description('Necessário só para ver os números na página Analytics.')
                ->schema([
                    TextInput::make('propertyId')->label('ID da propriedade')
                        ->placeholder('123456789')
                        ->regex('/^\s*\d{5,}\s*$/')
                        ->validationMessages(['regex' => 'Só números, ex.: 123456789.'])
                        ->helperText('No GA4: Administrador → Detalhes da propriedade → ID da propriedade (só números).'),
                    Textarea::make('credentials')->label('JSON da conta de serviço')
                        ->rows(6)
                        ->extraInputAttributes(['class' => 'font-mono text-xs', 'spellcheck' => 'false', 'autocomplete' => 'off'])
                        ->placeholder($clientEmail ? 'Chave já salva. Cole um novo JSON para trocar.' : '{ "type": "service_account", ... }')
                        ->rule(fn () => function (string $attribute, mixed $value, Closure $fail) {
                            if (filled($value) && ($error = GoogleAnalytics::credentialsError(trim($value)))) {
                                $fail($error);
                            }
                        })
                        ->helperText($clientEmail
                            ? "Conta em uso: {$clientEmail}. Ela precisa ter acesso de Leitor à propriedade."
                            : 'Guardado criptografado e nunca exibido de novo.'),
                    Text::make('Como gerar: no Google Cloud, ative a "Google Analytics Data API", crie uma conta de serviço e baixe uma chave JSON. Depois, no GA4, adicione o e-mail dessa conta como Leitor em Administrador → Gerenciamento de acesso à propriedade.')
                        ->color('gray'),
                ]),
        ];
    }
}

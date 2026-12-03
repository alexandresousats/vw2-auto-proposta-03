<?php

namespace App\Filament\Pages;

use App\Filament\Forms\Components\MarkdownStudio;
use App\Models\SiteGlobal;
use App\Support\LegalTexts;
use Filament\Notifications\Notification;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Callout;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;

class EditLegal extends GlobalPage
{
    protected static ?string $slug = 'paginas/privacidade';

    protected static ?string $title = 'Privacidade e cookies';

    protected static ?string $navigationLabel = 'Privacidade e cookies';

    protected static string | \BackedEnum | null $navigationIcon = 'heroicon-o-shield-check';

    protected static ?int $navigationSort = 6;

    public function getSubheading(): ?string
    {
        return 'Política de Privacidade, Política de Cookies e aviso de cookies do site (LGPD).';
    }

    public static function globalSlug(): string
    {
        return LegalTexts::GLOBAL_SLUG;
    }

    public static function defaults(): array
    {
        return LegalTexts::defaults();
    }

    public static function previewPath(): string
    {
        return '/privacidade';
    }

    public function save(): void
    {
        $data = $this->form->getState();
        $saved = SiteGlobal::get(static::globalSlug());

        // A versão não é campo do formulário: vem do que já está salvo e sobe com o toggle.
        $version = (int) ($saved['consentVersion'] ?? LegalTexts::CONSENT_VERSION);
        $data['consentVersion'] = ($data['resetConsent'] ?? false) ? $version + 1 : $version;
        unset($data['resetConsent']);

        SiteGlobal::put(static::globalSlug(), $data);
        $this->form->fill([...$data, 'resetConsent' => false]);

        Notification::make()
            ->success()
            ->title('Salvo')
            ->body($data['consentVersion'] > $version
                ? 'Os visitantes vão ver o aviso de cookies de novo.'
                : 'O site já mostra a nova versão (recarregue a página do site).')
            ->send();
    }

    protected function fields(): array
    {
        $tags = implode('  ', array_keys(LegalTexts::PLACEHOLDERS));

        return [
            Grid::make(['default' => 1, 'lg' => 3])->schema([
                Group::make([
                    Callout::make('Modelo para revisão jurídica')
                        ->description('Os textos seguem a LGPD, mas são um ponto de partida. Confira com o jurídico se refletem o que a empresa realmente faz (prazos, fornecedores, canais) antes de publicar.')
                        ->icon('heroicon-o-scale')
                        ->color('gray'),
                    Section::make('Política de Privacidade')->icon('heroicon-o-shield-check')
                        ->description("Página /privacidade. Marcadores trocados pelos dados ao lado: {$tags}")
                        ->schema([
                            MarkdownStudio::make('privacy')->hiddenLabel()->required()->rows(24),
                        ]),
                    Section::make('Política de Cookies')->icon('heroicon-o-finger-print')
                        ->description('Página /cookies. Se o site passar a usar outro cookie ou serviço, liste aqui.')
                        ->collapsible()
                        ->schema([
                            MarkdownStudio::make('cookies')->hiddenLabel()->required()->rows(20),
                        ]),
                ])->columnSpan(['lg' => 2]),
                Group::make([
                    Section::make('Dados da empresa')->icon('heroicon-o-building-office')
                        ->description('Obrigatórios pela LGPD. Uma linha do texto com dado vazio não aparece no site.')
                        ->schema([
                            Callout::make(fn (Get $get) => 'Faltam: '.implode(', ', LegalTexts::missing([
                                'company' => $get('company'), 'cnpj' => $get('cnpj'), 'address' => $get('address'), 'dpoEmail' => $get('dpoEmail'),
                            ])).'.')
                                ->icon('heroicon-o-exclamation-triangle')
                                ->color('gray')
                                ->visible(fn (Get $get) => filled(LegalTexts::missing([
                                    'company' => $get('company'), 'cnpj' => $get('cnpj'), 'address' => $get('address'), 'dpoEmail' => $get('dpoEmail'),
                                ]))),
                            TextInput::make('company')->label('Razão social')->live(onBlur: true),
                            TextInput::make('cnpj')->label('CNPJ')->mask('99.999.999/9999-99')->placeholder('00.000.000/0000-00')->live(onBlur: true),
                            Textarea::make('address')->label('Endereço')->rows(2)->live(onBlur: true),
                            TextInput::make('dpoName')->label('Encarregado (DPO)')
                                ->helperText('Pessoa ou empresa responsável pelos pedidos dos titulares.'),
                            TextInput::make('dpoEmail')->label('E-mail do encarregado')->email()->live(onBlur: true)
                                ->helperText('Canal para os titulares exercerem seus direitos (art. 41).'),
                            DatePicker::make('updatedAt')->label('Última atualização')->native(false)->displayFormat('d/m/Y'),
                        ]),
                    Section::make('Aviso de cookies')->icon('heroicon-o-chat-bubble-bottom-center-text')->schema([
                        Textarea::make('banner')->label('Texto do aviso')->required()->rows(5)
                            ->helperText('Os botões Aceitar, Recusar e Personalizar e os links das políticas aparecem sempre.'),
                        Toggle::make('resetConsent')->label('Pedir o consentimento de novo')
                            ->helperText('Ao salvar, todos os visitantes veem o aviso outra vez. Use quando os cookies ou finalidades mudarem.')
                            ->dehydrated(),
                    ]),
                ])->columnSpan(['lg' => 1]),
            ]),
        ];
    }
}

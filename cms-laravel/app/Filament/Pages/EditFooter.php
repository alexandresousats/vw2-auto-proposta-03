<?php

namespace App\Filament\Pages;

use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;

class EditFooter extends GlobalPage
{
    protected static ?string $slug = 'paginas/rodape';

    protected static ?string $title = 'Rodapé';

    protected static ?string $navigationLabel = 'Rodapé';

    protected static string | \BackedEnum | null $navigationIcon = 'heroicon-o-bars-3-bottom-left';

    protected static ?int $navigationSort = 5;

    public function getSubheading(): ?string
    {
        return 'Final de todas as páginas do site. Os links de privacidade e cookies aparecem sempre.';
    }

    public static function globalSlug(): string
    {
        return 'footer';
    }

    public static function defaults(): array
    {
        return [
            'description' => 'Agência de crescimento. Marca, conteúdo e tráfego trabalhando juntos para trazer clientes para o seu negócio.',
            'ctaLabel' => 'Montar proposta',
            'ctaLink' => '/#proposta',
            'links' => [
                ['label' => 'Portfólio', 'url' => '/#projetos'],
                ['label' => 'Serviços', 'url' => '/#servicos'],
                ['label' => 'Resultados', 'url' => '/#cases'],
                ['label' => 'Método', 'url' => '/#como-funciona'],
                ['label' => 'Todos os projetos', 'url' => '/projetos'],
                ['label' => 'Todos os cases', 'url' => '/cases'],
            ],
            'email' => 'contato@vw2digital.com.br',
            'phone' => '(11) 4000-0000',
            'copyright' => 'VW2 Digital. Todos os direitos reservados.',
            'tagline' => 'Crescimento que dá pra medir.',
        ];
    }

    protected function fields(): array
    {
        return [
            Grid::make(['default' => 1, 'lg' => 3])->schema([
                Group::make([
                    Section::make('Marca')->icon('heroicon-o-language')->schema([
                        Textarea::make('description')->label('Texto abaixo do logo')->rows(3),
                        Grid::make(2)->schema([
                            TextInput::make('ctaLabel')->label('Texto do botão')
                                ->helperText('Deixe vazio para esconder o botão.'),
                            TextInput::make('ctaLink')->label('Link do botão')
                                ->helperText('Caminho do site (ex.: /#proposta) ou URL completa.'),
                        ]),
                    ]),
                    Section::make('Navegação')->icon('heroicon-o-link')->collapsible()->schema([
                        Repeater::make('links')->hiddenLabel()
                            ->addActionLabel('Adicionar link')
                            ->reorderableWithButtons()
                            ->collapsible()
                            ->itemLabel(fn (array $state) => $state['label'] ?? 'Link')
                            ->grid(2)
                            ->schema([
                                TextInput::make('label')->label('Texto')->required(),
                                TextInput::make('url')->label('Link')->required()
                                    ->placeholder('/projetos ou https://…'),
                            ]),
                    ]),
                ])->columnSpan(['lg' => 2]),
                Group::make([
                    Section::make('Contato')->icon('heroicon-o-envelope')->schema([
                        TextInput::make('email')->label('E-mail')->email(),
                        TextInput::make('phone')->label('Telefone / WhatsApp'),
                    ]),
                    Section::make('Linha final')->icon('heroicon-o-minus')->schema([
                        TextInput::make('copyright')->label('Direitos autorais')
                            ->helperText('O site coloca “© ano” na frente.'),
                        TextInput::make('tagline')->label('Frase à direita'),
                    ]),
                ])->columnSpan(['lg' => 1]),
            ]),
        ];
    }
}

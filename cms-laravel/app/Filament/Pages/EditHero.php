<?php

namespace App\Filament\Pages;

use App\Filament\Forms\Components\MarkdownStudio;
use App\Filament\Support\Fields;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Slider;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;

class EditHero extends GlobalPage
{
    protected static ?string $slug = 'paginas/hero';

    protected static ?string $title = 'Hero';

    protected static ?string $navigationLabel = 'Hero (topo)';

    protected static string | \BackedEnum | null $navigationIcon = 'heroicon-o-sparkles';

    protected static ?int $navigationSort = 2;

    public function getSubheading(): ?string
    {
        return 'Primeira seção da home — foto de fundo, altura, textos e CTA.';
    }

    public static function globalSlug(): string
    {
        return 'hero';
    }

    public static function defaults(): array
    {
        return [
            'media' => ['image_url' => '/hero-team.png', 'image' => null, 'height' => 100, 'objectPosition' => 'center'],
            'tags' => ['Marca', 'Conteúdo', 'Tráfego', 'Vendas'],
            'title' => "Marcas que\n\n*crescem*\n\nde verdade.",
            'subtitle' => 'Somos a VW2 Digital, agência de crescimento. Marca, conteúdo e tráfego trabalhando juntos para trazer clientes, e não só curtidas.',
            'ctaLabel' => 'Montar minha proposta',
            'ctaLink' => '#proposta',
            'secondaryCtaLabel' => 'Ver portfólio',
            'secondaryCtaLink' => '#projetos',
            'stats' => [
                ['value' => '+120', 'label' => 'marcas atendidas'],
                ['value' => '4.8x', 'label' => 'retorno médio em mídia'],
                ['value' => '8 anos', 'label' => 'fazendo marcas crescerem'],
            ],
        ];
    }

    protected function fields(): array
    {
        return [
            Grid::make(['default' => 1, 'lg' => 3])->schema([
                Group::make([
                    Section::make('Textos')->icon('heroicon-o-language')->schema([
                        MarkdownStudio::make('title')->label('Título (Markdown)')->required()->rows(6)
                            ->defaultColor('#ffffff')->darkPreview()
                            ->helperText('O site renderiza este Markdown: *itálico*, **negrito**, # H1–### H3, cor e tamanho (px). Selecione o texto e use a barra.'),
                        Textarea::make('subtitle')->label('Subtítulo')->required()->rows(2),
                        Grid::make(2)->schema([
                            TextInput::make('ctaLabel')->label('Texto do botão')->required(),
                            TextInput::make('ctaLink')->label('Link do botão')
                                ->helperText('URL completa (ex.: https://wa.me/55...) ou âncora (ex.: #proposta).'),
                        ]),
                        Grid::make(2)->schema([
                            TextInput::make('secondaryCtaLabel')->label('Texto do botão secundário')
                                ->helperText('Deixe vazio para esconder o botão.'),
                            TextInput::make('secondaryCtaLink')->label('Link do botão secundário')
                                ->helperText('URL completa ou âncora (ex.: #projetos).'),
                        ]),
                    ]),
                    Section::make('Números')->icon('heroicon-o-chart-bar')->collapsible()
                        ->description('Faixa de números na base do hero. Até 3 ficam lado a lado.')
                        ->schema([
                            Repeater::make('stats')->hiddenLabel()
                                ->addActionLabel('Adicionar número')
                                ->reorderableWithButtons()
                                ->maxItems(3)
                                ->grid(3)
                                ->itemLabel(fn (array $state) => $state['value'] ?? 'Número')
                                ->schema([
                                    TextInput::make('value')->label('Número')->required()->placeholder('Ex.: +120'),
                                    TextInput::make('label')->label('Legenda')->required()->placeholder('Ex.: marcas atendidas'),
                                ]),
                        ]),
                    Section::make('Tags')->icon('heroicon-o-tag')->collapsible()->schema([
                        Repeater::make('tags')->hiddenLabel()
                            ->simple(TextInput::make('label')->required()->placeholder('Ex.: Estratégia'))
                            ->addActionLabel('Adicionar tag')
                            ->reorderableWithButtons()
                            ->grid(2),
                    ]),
                ])->columnSpan(['lg' => 2]),
                Group::make([
                    Fields::image('hero', 'media.image', 'media.image_url', 'Foto de fundo', 'URL externa, caminho público (ex.: /hero-team.png) ou upload.'),
                    Section::make('Tamanho')->icon('heroicon-o-arrows-pointing-out')->compact()->schema([
                        Slider::make('media.height')->label('Altura do hero (vh)')->range(50, 100)->step(5)->default(85)
                            ->tooltips()->helperText('100 = tela cheia.'),
                        TextInput::make('media.objectPosition')->label('Posição da foto')->default('center')
                            ->datalist(['center', 'center top', 'center bottom', 'left center', 'right center', '70% center'])
                            ->helperText('Ex.: center, center top, 70% center'),
                    ]),
                ])->columnSpan(['lg' => 1]),
            ]),
        ];
    }
}

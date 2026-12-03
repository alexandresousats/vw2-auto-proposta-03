<?php

namespace App\Filament\Pages;

use App\Filament\Widgets\Analytics\AnalyticsCities;
use App\Filament\Widgets\Analytics\AnalyticsDevices;
use App\Filament\Widgets\Analytics\AnalyticsOverview;
use App\Filament\Widgets\Analytics\AnalyticsSources;
use App\Filament\Widgets\Analytics\AnalyticsTopPages;
use App\Filament\Widgets\Analytics\AnalyticsTrafficChart;
use App\Support\AnalyticsReports;
use App\Support\GoogleAnalytics;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Notifications\Notification;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Pages\Dashboard\Concerns\HasFiltersForm;
use Filament\Schemas\Schema;

/** Visitas do site lidas do Google Analytics 4. */
class Analytics extends BaseDashboard
{
    use HasFiltersForm;

    protected static string $routePath = 'analytics';

    protected static ?string $title = 'Analytics';

    protected static string | \BackedEnum | null $navigationIcon = 'heroicon-o-chart-bar-square';

    protected static ?int $navigationSort = -1;

    public function getSubheading(): ?string
    {
        return 'Visitas, origens e leads do site, direto do Google Analytics.';
    }

    public function filtersForm(Schema $schema): Schema
    {
        return $schema->components([
            Select::make('period')
                ->hiddenLabel()
                ->options(AnalyticsReports::PERIODS)
                ->default(AnalyticsReports::DEFAULT_PERIOD)
                ->selectablePlaceholder(false)
                ->native(false)
                ->visible(fn () => GoogleAnalytics::isReportingConfigured()),
        ]);
    }

    public function getWidgets(): array
    {
        return [
            AnalyticsOverview::class,
            AnalyticsTrafficChart::class,
            AnalyticsTopPages::class,
            AnalyticsSources::class,
            AnalyticsDevices::class,
            AnalyticsCities::class,
        ];
    }

    public function getColumns(): int | array
    {
        return ['md' => 2];
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('refresh')
                ->label('Atualizar')
                ->icon('heroicon-m-arrow-path')
                ->color('gray')
                ->visible(fn () => GoogleAnalytics::isReportingConfigured())
                ->action(function () {
                    GoogleAnalytics::flush();
                    Notification::make()->success()->title('Dados atualizados')->send();
                    $this->redirect(static::getUrl(), navigate: true);
                }),
            Action::make('settings')
                ->label('Configurar')
                ->icon('heroicon-m-cog-6-tooth')
                ->color('gray')
                ->url(fn () => EditAnalytics::getUrl()),
        ];
    }
}

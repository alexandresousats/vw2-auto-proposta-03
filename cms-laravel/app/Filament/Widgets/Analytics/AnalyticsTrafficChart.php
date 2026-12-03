<?php

namespace App\Filament\Widgets\Analytics;

use App\Filament\Widgets\Analytics\Concerns\ReadsAnalytics;
use App\Filament\Widgets\ProposalsChart;
use App\Support\AnalyticsReports;
use Filament\Widgets\ChartWidget;

class AnalyticsTrafficChart extends ChartWidget
{
    use ReadsAnalytics;

    protected static bool $isDiscovered = false;

    protected static ?int $sort = 2;

    protected ?string $heading = 'Visitas por dia';

    protected ?string $maxHeight = '280px';

    protected int | string | array $columnSpan = 'full';

    public function getDescription(): ?string
    {
        return AnalyticsReports::PERIODS[(string) $this->days()] ?? null;
    }

    protected function getData(): array
    {
        [$daily, $error] = $this->attempt(fn () => AnalyticsReports::daily($this->days()));

        if ($error) {
            return ['datasets' => [], 'labels' => []];
        }

        // Mesmas linhas do gráfico de propostas: a única cor do painel.
        $line = fn (string $label, array $data, string $color) => [
            'label' => $label,
            'data' => $data,
            'borderColor' => $color,
            'backgroundColor' => $color,
            'borderWidth' => 1.5,
            'fill' => false,
            'pointRadius' => 0,
            'pointHoverRadius' => 3,
            'cubicInterpolationMode' => 'monotone',
        ];

        return [
            'datasets' => [
                $line('Usuários', $daily['users'], '#8b5cf6'),
                $line('Sessões', $daily['sessions'], '#16a34a'),
            ],
            'labels' => $daily['labels'],
        ];
    }

    protected function getOptions(): array
    {
        return ProposalsChart::chartOptions();
    }

    protected function getType(): string
    {
        return 'line';
    }
}

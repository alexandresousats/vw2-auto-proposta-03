<?php

namespace App\Filament\Widgets;

use App\Models\Proposal;
use Filament\Widgets\ChartWidget;
use Illuminate\Support\Carbon;

class ProposalsChart extends ChartWidget
{
    protected static ?int $sort = 2;

    protected ?string $heading = 'Propostas por mês';

    protected ?string $description = 'Últimos 6 meses';

    protected ?string $maxHeight = '260px';

    protected int | string | array $columnSpan = ['md' => 2, 'xl' => 2];

    protected function getData(): array
    {
        $months = collect(range(5, 0))->map(fn ($m) => Carbon::now()->startOfMonth()->subMonths($m));
        $all = Proposal::query()->where('created_at', '>=', $months->first())->get(['created_at', 'status']);

        $received = $months->map(fn ($m) => $all->filter(fn ($p) => $p->created_at->isSameMonth($m))->count());
        $accepted = $months->map(fn ($m) => $all->filter(fn ($p) => $p->created_at->isSameMonth($m) && in_array($p->status, ['aceita', 'fechada'], true))->count());

        // Linhas do gráfico: a única cor do painel, junto com as setas de tendência.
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
                $line('Recebidas', $received->all(), '#8b5cf6'),
                $line('Aceitas', $accepted->all(), '#16a34a'),
            ],
            'labels' => $months->map(fn ($m) => ucfirst($m->translatedFormat('M')))->all(),
        ];
    }

    protected function getOptions(): array
    {
        return static::chartOptions();
    }

    /** Opções do gráfico de linhas do painel (também usadas na página Analytics). */
    public static function chartOptions(): array
    {
        $muted = '#a3a3a3';

        return [
            'interaction' => ['mode' => 'index', 'intersect' => false],
            'plugins' => [
                'legend' => [
                    'position' => 'top',
                    'align' => 'end',
                    'labels' => ['boxWidth' => 8, 'boxHeight' => 8, 'usePointStyle' => true, 'pointStyle' => 'circle', 'color' => $muted, 'padding' => 16],
                ],
            ],
            'scales' => [
                'x' => [
                    'grid' => ['display' => false],
                    'border' => ['display' => false],
                    'ticks' => ['color' => $muted],
                ],
                'y' => [
                    'beginAtZero' => true,
                    'grid' => ['color' => 'rgba(127, 127, 127, 0.12)'],
                    'border' => ['display' => false],
                    'ticks' => ['precision' => 0, 'color' => $muted, 'maxTicksLimit' => 4],
                ],
            ],
        ];
    }

    protected function getType(): string
    {
        return 'line';
    }
}

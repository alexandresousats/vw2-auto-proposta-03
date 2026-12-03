<?php

namespace App\Filament\Widgets\Analytics;

use App\Filament\Widgets\Analytics\Concerns\ReadsAnalytics;
use App\Support\AnalyticsReports;
use Filament\Widgets\Widget;

/** Lista ranqueada de uma dimensão do GA4 (páginas, origens, países…). */
abstract class AnalyticsBreakdown extends Widget
{
    use ReadsAnalytics;

    protected static bool $isDiscovered = false;

    protected string $view = 'filament.widgets.analytics-breakdown';

    protected int | string | array $columnSpan = 1;

    abstract public function heading(): string;

    abstract protected function dimension(): string;

    protected function metric(): string
    {
        return 'activeUsers';
    }

    public function metricLabel(): string
    {
        return 'usuários';
    }

    /** Ajusta o texto que o GA4 devolve para algo legível. */
    protected function label(string $value): string
    {
        return $value === '(not set)' || $value === '' ? 'Não definido' : $value;
    }

    /** @return array{0: ?array, 1: ?string} */
    public function getRows(): array
    {
        return $this->attempt(function () {
            $rows = AnalyticsReports::breakdown($this->dimension(), $this->metric(), $this->days());
            $total = max(1, array_sum(array_column($rows, 'value')));
            $max = max(1, max(array_column($rows, 'value') ?: [0]));

            return array_map(fn ($r) => [
                'label' => $this->label($r['label']),
                'value' => AnalyticsReports::number($r['value']),
                'share' => round($r['value'] / $total * 100),
                'bar' => round($r['value'] / $max * 100),
            ], $rows);
        });
    }
}

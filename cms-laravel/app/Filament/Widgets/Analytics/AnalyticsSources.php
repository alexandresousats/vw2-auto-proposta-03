<?php

namespace App\Filament\Widgets\Analytics;

class AnalyticsSources extends AnalyticsBreakdown
{
    protected static ?int $sort = 4;

    public function heading(): string
    {
        return 'Origem do tráfego';
    }

    protected function dimension(): string
    {
        return 'sessionSourceMedium';
    }

    protected function metric(): string
    {
        return 'sessions';
    }

    public function metricLabel(): string
    {
        return 'sessões';
    }

    protected function label(string $value): string
    {
        return match ($value) {
            '(direct) / (none)' => 'Direto',
            default => parent::label($value),
        };
    }
}

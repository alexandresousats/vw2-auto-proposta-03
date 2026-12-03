<?php

namespace App\Filament\Widgets\Analytics;

class AnalyticsCities extends AnalyticsBreakdown
{
    protected static ?int $sort = 6;

    public function heading(): string
    {
        return 'Cidades';
    }

    protected function dimension(): string
    {
        return 'city';
    }
}

<?php

namespace App\Filament\Widgets\Analytics;

class AnalyticsTopPages extends AnalyticsBreakdown
{
    protected static ?int $sort = 3;

    public function heading(): string
    {
        return 'Páginas mais vistas';
    }

    protected function dimension(): string
    {
        return 'pagePath';
    }

    protected function metric(): string
    {
        return 'screenPageViews';
    }

    public function metricLabel(): string
    {
        return 'visualizações';
    }
}

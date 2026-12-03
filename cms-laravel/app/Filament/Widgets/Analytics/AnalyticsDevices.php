<?php

namespace App\Filament\Widgets\Analytics;

class AnalyticsDevices extends AnalyticsBreakdown
{
    protected static ?int $sort = 5;

    public function heading(): string
    {
        return 'Dispositivos';
    }

    protected function dimension(): string
    {
        return 'deviceCategory';
    }

    protected function label(string $value): string
    {
        return match ($value) {
            'desktop' => 'Computador',
            'mobile' => 'Celular',
            'tablet' => 'Tablet',
            default => parent::label($value),
        };
    }
}

<?php

namespace App\Filament\Widgets\Analytics\Concerns;

use App\Support\AnalyticsReports;
use App\Support\GoogleAnalytics;
use Filament\Widgets\Concerns\InteractsWithPageFilters;
use RuntimeException;

/** Período escolhido no filtro da página Analytics e chamadas protegidas à API. */
trait ReadsAnalytics
{
    use InteractsWithPageFilters;

    public static function canView(): bool
    {
        return GoogleAnalytics::isReportingConfigured();
    }

    protected function days(): int
    {
        return AnalyticsReports::days($this->pageFilters['period'] ?? null);
    }

    /**
     * Roda a leitura e devolve [dados, erro]. Um erro da API vira mensagem, não exceção.
     *
     * @return array{0: mixed, 1: ?string}
     */
    protected function attempt(callable $read): array
    {
        try {
            return [$read(), null];
        } catch (RuntimeException $e) {
            return [null, $e->getMessage()];
        } catch (\Throwable $e) {
            report($e);

            return [null, 'Não foi possível ler o Google Analytics agora.'];
        }
    }
}

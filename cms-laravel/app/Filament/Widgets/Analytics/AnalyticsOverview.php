<?php

namespace App\Filament\Widgets\Analytics;

use App\Filament\Pages\EditAnalytics;
use App\Filament\Widgets\Analytics\Concerns\ReadsAnalytics;
use App\Filament\Widgets\CmsStats;
use App\Support\AnalyticsReports as R;
use App\Support\GoogleAnalytics;
use Filament\Widgets\Widget;

class AnalyticsOverview extends Widget
{
    use ReadsAnalytics;

    protected static bool $isDiscovered = false;

    protected static ?int $sort = 1;

    protected string $view = 'filament.widgets.analytics-overview';

    protected int | string | array $columnSpan = 'full';

    protected static bool $isLazy = false;

    /** Sem configuração, este widget mostra os passos; os demais ficam escondidos. */
    public static function canView(): bool
    {
        return true;
    }

    public function isConfigured(): bool
    {
        return GoogleAnalytics::isReportingConfigured();
    }

    public function settingsUrl(): string
    {
        return EditAnalytics::getUrl();
    }

    /** @return array{0: ?array, 1: ?string} */
    public function getStats(): array
    {
        return $this->attempt(function () {
            $days = $this->days();
            $t = R::totals($days);
            $leads = R::leads($days);
            $daily = R::daily($days);
            $now = rescue(fn () => R::activeNow(), null, report: false);

            $stat = fn (string $label, float $value, float $prev, string $note, ?string $spark = null) => [
                'label' => $label,
                'value' => R::number($value),
                'note' => $note,
                'trend' => R::change($value, $prev),
                'trendLabel' => ($c = R::change($value, $prev)) !== null ? abs($c).'%' : null,
                'spark' => $spark,
                'url' => null,
            ];

            $sessions = $t['sessions']['now'];

            return [
                $stat('Usuários', $t['activeUsers']['now'], $t['activeUsers']['prev'],
                    is_null($now) ? R::number($t['newUsers']['now']).' novos' : R::number($now).' agora no site',
                    CmsStats::sparkPath($daily['users'])),
                $stat('Sessões', $sessions, $t['sessions']['prev'],
                    'engajamento '.round($t['engagementRate']['now'] * 100).'% · '.R::duration($t['averageSessionDuration']['now']),
                    CmsStats::sparkPath($daily['sessions'])),
                $stat('Visualizações', $t['screenPageViews']['now'], $t['screenPageViews']['prev'],
                    $sessions ? number_format($t['screenPageViews']['now'] / $sessions, 1, ',', '.').' páginas por sessão' : 'sem sessões'),
                $stat('Leads do site', $leads['now'], $leads['prev'],
                    $sessions ? number_format($leads['now'] / $sessions * 100, 1, ',', '.').'% das sessões' : 'propostas enviadas'),
            ];
        });
    }
}

<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Projects\ProjectResource;
use App\Filament\Resources\Proposals\ProposalResource;
use App\Models\CaseStudy;
use App\Models\Project;
use App\Models\Proposal;
use App\Models\Service;
use Filament\Widgets\Widget;
use Illuminate\Support\Carbon;

class CmsStats extends Widget
{
    protected static ?int $sort = 1;

    protected string $view = 'filament.widgets.cms-stats';

    protected int | string | array $columnSpan = 'full';

    protected static bool $isLazy = false;

    /**
     * @return array<int, array{label: string, value: string, note: ?string, trend: ?int, spark: ?string, url: ?string}>
     */
    public function getStats(): array
    {
        $today = Carbon::today();

        $daily = Proposal::query()->where('created_at', '>=', $today->copy()->subDays(13))
            ->get(['created_at'])->groupBy(fn ($p) => $p->created_at->toDateString());
        $spark = collect(range(13, 0))
            ->map(fn ($d) => $daily->get($today->copy()->subDays($d)->toDateString())?->count() ?? 0)
            ->all();
        $thisWeek = array_sum(array_slice($spark, -7));
        $lastWeek = array_sum(array_slice($spark, 0, 7));

        $new = Proposal::query()->where('status', 'nova')->count();
        $negotiating = Proposal::query()->where('status', 'negociacao')->count();

        $rateFor = function (Carbon $from, ?Carbon $to = null): ?int {
            $query = Proposal::query()->whereIn('status', Proposal::VIEWABLE)
                ->where('created_at', '>=', $from)
                ->when($to, fn ($q) => $q->where('created_at', '<', $to));
            $sent = (clone $query)->count();

            return $sent ? (int) round((clone $query)->whereIn('status', ['aceita', 'fechada'])->count() / $sent * 100) : null;
        };

        $sent = Proposal::query()->whereIn('status', Proposal::VIEWABLE)->count();
        $won = Proposal::query()->whereIn('status', ['aceita', 'fechada'])->count();
        $rate = $sent ? (int) round($won / $sent * 100) : 0;
        $rateNow = $rateFor($today->copy()->subDays(30));
        $ratePrev = $rateFor($today->copy()->subDays(60), $today->copy()->subDays(30));

        $projects = Project::query()->count();
        $cases = CaseStudy::query()->where('published', true)->count();
        $services = Service::query()->where('active', true)->count();

        return [
            [
                'label' => 'Propostas novas',
                'value' => (string) $new,
                'note' => "{$thisWeek} nos últimos 7 dias",
                'trend' => $thisWeek - $lastWeek,
                'spark' => static::sparkPath($spark),
                'url' => ProposalResource::getUrl('index', ['tab' => 'nova']),
            ],
            [
                'label' => 'Em negociação',
                'value' => (string) $negotiating,
                'note' => $negotiating ? 'aguardando resposta' : 'nada pendente',
                'trend' => null,
                'spark' => null,
                'url' => ProposalResource::getUrl('index', ['tab' => 'negociacao']),
            ],
            [
                'label' => 'Taxa de aceite',
                'value' => "{$rate}%",
                'note' => "{$won} de {$sent} enviadas",
                'trend' => ($rateNow !== null && $ratePrev !== null) ? $rateNow - $ratePrev : null,
                'spark' => null,
                'url' => null,
            ],
            [
                'label' => 'Conteúdo no ar',
                'value' => (string) ($projects + $cases),
                'note' => "{$projects} projetos · {$cases} cases · {$services} serviços",
                'trend' => null,
                'spark' => null,
                'url' => ProjectResource::getUrl(),
            ],
        ];
    }

    /** @param  array<int, int>  $points */
    public static function sparkPath(array $points): ?string
    {
        if (count($points) < 2) {
            return null;
        }

        $max = max(1, max($points));
        $step = 100 / (count($points) - 1);

        return collect($points)
            ->map(fn ($v, $i) => ($i ? 'L' : 'M').round($i * $step, 2).' '.round(30 - ($v / $max) * 28, 2))
            ->implode(' ');
    }
}

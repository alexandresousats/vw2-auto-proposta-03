<?php

namespace App\Support;

use Illuminate\Support\Carbon;

/**
 * Relatórios GA4 já no formato que os widgets da página Analytics usam.
 * Cada método faz no máximo uma chamada (cacheada) à Data API.
 */
class AnalyticsReports
{
    public const PERIODS = ['7' => 'Últimos 7 dias', '28' => 'Últimos 28 dias', '90' => 'Últimos 90 dias'];

    public const DEFAULT_PERIOD = '28';

    public static function days(mixed $period): int
    {
        return array_key_exists((string) $period, self::PERIODS) ? (int) $period : (int) self::DEFAULT_PERIOD;
    }

    /** Período atual e o anterior de mesmo tamanho, para as tendências. */
    private static function ranges(int $days): array
    {
        return [
            ['startDate' => ($days - 1).'daysAgo', 'endDate' => 'today', 'name' => 'atual'],
            ['startDate' => ($days * 2 - 1).'daysAgo', 'endDate' => $days.'daysAgo', 'name' => 'anterior'],
        ];
    }

    /**
     * Totais do período e do anterior.
     *
     * @return array<string, array{now: float, prev: float}>
     */
    public static function totals(int $days): array
    {
        $metrics = ['activeUsers', 'sessions', 'screenPageViews', 'engagementRate', 'averageSessionDuration', 'newUsers'];

        $report = GoogleAnalytics::report([
            'dateRanges' => self::ranges($days),
            'metrics' => array_map(fn ($m) => ['name' => $m], $metrics),
        ]);

        $out = array_fill_keys($metrics, ['now' => 0.0, 'prev' => 0.0]);
        foreach ($report['rows'] ?? [] as $row) {
            $which = ($row['dimensionValues'][0]['value'] ?? 'atual') === 'anterior' ? 'prev' : 'now';
            foreach ($metrics as $i => $m) {
                $out[$m][$which] = (float) ($row['metricValues'][$i]['value'] ?? 0);
            }
        }

        return $out;
    }

    /** Leads (evento generate_lead do formulário de proposta) no período e no anterior. */
    public static function leads(int $days): array
    {
        $report = GoogleAnalytics::report([
            'dateRanges' => self::ranges($days),
            'metrics' => [['name' => 'eventCount']],
            'dimensionFilter' => ['filter' => ['fieldName' => 'eventName', 'stringFilter' => ['value' => 'generate_lead']]],
        ]);

        $out = ['now' => 0.0, 'prev' => 0.0];
        foreach ($report['rows'] ?? [] as $row) {
            $which = ($row['dimensionValues'][0]['value'] ?? 'atual') === 'anterior' ? 'prev' : 'now';
            $out[$which] = (float) ($row['metricValues'][0]['value'] ?? 0);
        }

        return $out;
    }

    /**
     * Usuários e sessões por dia, com zeros nos dias sem visitas.
     *
     * @return array{labels: array<int, string>, users: array<int, int>, sessions: array<int, int>}
     */
    public static function daily(int $days): array
    {
        $report = GoogleAnalytics::report([
            'dateRanges' => [['startDate' => ($days - 1).'daysAgo', 'endDate' => 'today']],
            'dimensions' => [['name' => 'date']],
            'metrics' => [['name' => 'activeUsers'], ['name' => 'sessions']],
            'orderBys' => [['dimension' => ['dimensionName' => 'date']]],
            'limit' => 400,
        ]);

        $byDate = collect($report['rows'] ?? [])->keyBy(fn ($r) => $r['dimensionValues'][0]['value']);
        $dates = collect(range($days - 1, 0))->map(fn ($d) => Carbon::today()->subDays($d));

        return [
            'labels' => $dates->map(fn (Carbon $d) => $d->translatedFormat($days > 31 ? 'd/m' : 'd M'))->all(),
            'users' => $dates->map(fn (Carbon $d) => (int) ($byDate[$d->format('Ymd')]['metricValues'][0]['value'] ?? 0))->all(),
            'sessions' => $dates->map(fn (Carbon $d) => (int) ($byDate[$d->format('Ymd')]['metricValues'][1]['value'] ?? 0))->all(),
        ];
    }

    /**
     * Ranking de uma dimensão por uma métrica.
     *
     * @return array<int, array{label: string, value: int}>
     */
    public static function breakdown(string $dimension, string $metric, int $days, int $limit = 8): array
    {
        $report = GoogleAnalytics::report([
            'dateRanges' => [['startDate' => ($days - 1).'daysAgo', 'endDate' => 'today']],
            'dimensions' => [['name' => $dimension]],
            'metrics' => [['name' => $metric]],
            'orderBys' => [['metric' => ['metricName' => $metric], 'desc' => true]],
            'limit' => $limit,
        ]);

        return collect($report['rows'] ?? [])
            ->map(fn ($r) => [
                'label' => (string) ($r['dimensionValues'][0]['value'] ?? ''),
                'value' => (int) ($r['metricValues'][0]['value'] ?? 0),
            ])
            ->all();
    }

    /** Usuários ativos nos últimos 30 minutos. */
    public static function activeNow(): int
    {
        $report = GoogleAnalytics::realtime(['metrics' => [['name' => 'activeUsers']]]);

        return (int) ($report['rows'][0]['metricValues'][0]['value'] ?? 0);
    }

    /** Variação percentual inteira; null quando não há base de comparação. */
    public static function change(float $now, float $prev): ?int
    {
        return $prev > 0 ? (int) round(($now - $prev) / $prev * 100) : null;
    }

    public static function number(float $value): string
    {
        return number_format($value, 0, ',', '.');
    }

    public static function duration(float $seconds): string
    {
        $seconds = (int) round($seconds);

        return $seconds >= 60 ? intdiv($seconds, 60).'min '.str_pad((string) ($seconds % 60), 2, '0', STR_PAD_LEFT).'s' : "{$seconds}s";
    }
}

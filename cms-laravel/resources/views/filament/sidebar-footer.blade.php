@php
    $siteUrl = config('cms.frontend_url');
    $host = parse_url($siteUrl, PHP_URL_HOST).(parse_url($siteUrl, PHP_URL_PORT) ? ':'.parse_url($siteUrl, PHP_URL_PORT) : '');
@endphp

<div class="nx-sidebar-foot">
    <a
        href="{{ $siteUrl }}"
        target="_blank"
        rel="noopener"
        class="group flex items-center justify-between gap-3 text-sm text-(--nx-muted) transition-colors hover:text-(--nx-ink)"
    >
        <span class="min-w-0">
            <span class="block">Abrir o site</span>
            <span class="block truncate text-xs text-(--nx-faint)">{{ $host }}</span>
        </span>
        <x-filament::icon icon="heroicon-m-arrow-up-right" class="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
</div>

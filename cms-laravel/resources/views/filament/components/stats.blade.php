{{--
    Faixa de números (Painel e Analytics).
    Cada item: label, value, note, trend (int|null), trendLabel (opcional, ex.: "12%"), spark (path SVG|null), url (|null).
--}}
<div class="nx-stats">
    @foreach ($stats as $stat)
        @php($tag = ($stat['url'] ?? null) ? 'a' : 'div')
        <{{ $tag }}
            @if ($stat['url'] ?? null) href="{{ $stat['url'] }}" wire:navigate @endif
            class="nx-stat {{ ($stat['url'] ?? null) ? 'group' : '' }}"
        >
            <span class="nx-stat__label">{{ $stat['label'] }}</span>
            <span class="nx-stat__value transition-opacity group-hover:opacity-60">{{ $stat['value'] }}</span>

            <span class="nx-stat__note">
                @if (! is_null($stat['trend'] ?? null))
                    @php($trendText = $stat['trendLabel'] ?? abs($stat['trend']))
                    @if ($stat['trend'] > 0)
                        <span class="nx-trend nx-trend--up" title="Comparado ao período anterior">
                            <x-filament::icon icon="heroicon-m-arrow-up-right" class="h-3.5 w-3.5" />{{ $trendText }}
                        </span>
                    @elseif ($stat['trend'] < 0)
                        <span class="nx-trend nx-trend--down" title="Comparado ao período anterior">
                            <x-filament::icon icon="heroicon-m-arrow-down-right" class="h-3.5 w-3.5" />{{ $trendText }}
                        </span>
                    @else
                        <span class="nx-trend nx-trend--flat" title="Igual ao período anterior">
                            <x-filament::icon icon="heroicon-m-arrow-right" class="h-3.5 w-3.5" />{{ $trendText }}
                        </span>
                    @endif
                @endif
                <span class="truncate">{{ $stat['note'] }}</span>
            </span>

            @if ($stat['spark'] ?? null)
                <svg class="nx-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
                    <path d="{{ $stat['spark'] }}" />
                </svg>
            @endif
        </{{ $tag }}>
    @endforeach
</div>

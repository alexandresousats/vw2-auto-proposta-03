@php([$rows, $error] = $this->getRows())

<x-filament-widgets::widget>
    <div class="nx-rank-head">
        <p class="nx-eyebrow">{{ $this->heading() }}</p>
        <span class="nx-rank-head__metric">{{ $this->metricLabel() }}</span>
    </div>

    @if ($error)
        <p class="nx-empty__text">{{ $error }}</p>
    @elseif (empty($rows))
        <p class="nx-empty__text">Sem dados neste período.</p>
    @else
        <ol class="nx-rank">
            @foreach ($rows as $row)
                <li class="nx-rank__row" title="{{ $row['label'] }} · {{ $row['share'] }}%">
                    <span class="nx-rank__bar" style="width: {{ $row['bar'] }}%" aria-hidden="true"></span>
                    <span class="nx-rank__label">{{ $row['label'] }}</span>
                    <span class="nx-rank__value">{{ $row['value'] }}</span>
                </li>
            @endforeach
        </ol>
    @endif
</x-filament-widgets::widget>

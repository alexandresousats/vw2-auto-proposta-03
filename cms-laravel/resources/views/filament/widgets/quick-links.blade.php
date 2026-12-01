<x-filament-widgets::widget>
    <p class="nx-eyebrow">Atalhos</p>
    <nav class="nx-links" aria-label="Atalhos">
        @foreach ($this->getLinks() as $link)
            <a
                href="{{ $link['url'] }}"
                @if ($link['external'] ?? false) target="_blank" rel="noopener" @else wire:navigate @endif
            >
                <span>{{ $link['label'] }}</span>
                <x-filament::icon :icon="($link['external'] ?? false) ? 'heroicon-m-arrow-up-right' : 'heroicon-m-arrow-right'" />
            </a>
        @endforeach
    </nav>
</x-filament-widgets::widget>

<x-filament-widgets::widget>
    <div wire:poll.30s>
        @include('filament.components.stats', ['stats' => $this->getStats()])
    </div>
</x-filament-widgets::widget>

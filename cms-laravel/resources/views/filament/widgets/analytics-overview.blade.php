<x-filament-widgets::widget>
    @if (! $this->isConfigured())
        <div class="nx-empty">
            <p class="nx-eyebrow">Conecte o Google Analytics</p>
            <ol class="nx-steps">
                <li>No GA4, copie o <strong>ID da métrica</strong> (G-…) e o <strong>ID da propriedade</strong> (só números).</li>
                <li>No Google Cloud, ative a <strong>Google Analytics Data API</strong>, crie uma conta de serviço e baixe a chave JSON.</li>
                <li>No GA4, adicione o e-mail da conta de serviço como <strong>Leitor</strong> da propriedade.</li>
                <li>Cole tudo na tela de configuração e salve.</li>
            </ol>
            <x-filament::button tag="a" :href="$this->settingsUrl()" wire:navigate icon="heroicon-m-arrow-right" icon-position="after">
                Configurar
            </x-filament::button>
        </div>
    @else
        @php([$stats, $error] = $this->getStats())

        @if ($error)
            <div class="nx-empty">
                <p class="nx-eyebrow">Não foi possível ler o Google Analytics</p>
                <p class="nx-empty__text">{{ $error }}</p>
                <x-filament::button tag="a" :href="$this->settingsUrl()" wire:navigate color="gray">
                    Revisar configuração
                </x-filament::button>
            </div>
        @else
            <div wire:poll.60s>
                @include('filament.components.stats', ['stats' => $stats])
            </div>
        @endif
    @endif
</x-filament-widgets::widget>

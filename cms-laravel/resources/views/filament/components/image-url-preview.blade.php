@if (filled($url ?? null))
    <div class="overflow-hidden rounded-lg ring-1 ring-(--nx-line)">
        <img src="{{ $url }}" alt="" class="max-h-48 w-full object-contain" loading="lazy" />
    </div>
@endif

@props([
    'tabs' => [],
    'label' => null,
    'selected' => null,
])

{{--
    Tabs over switchable panels.

    Pass the tabs as data; write each panel in a slot named by the tab's key:

        <x-me::tabs :tabs="[
            ['key' => 'overview', 'label' => 'Overview', 'icon' => 'home'],
            ['key' => 'network', 'label' => 'Network'],
        ]" label="Sections">
            <x-slot:overview>…</x-slot:overview>
            <x-slot:network>…</x-slot:network>
        </x-me::tabs>

    Selection, roving focus and the arrow keys come from @my-eyes/core, so a tab
    behaves the same here as in the Vue and React components.
--}}

@php
    $uid = 'me-tabs-'.\Illuminate\Support\Str::random(8);
    $active = $selected ?? ($tabs[0]['key'] ?? null);
@endphp

<div {{ $attributes->class(['me-tabs']) }} data-me-tabs data-me-selected="{{ $active }}">
    <div class="me-tabs__list" role="tablist" @if ($label) aria-label="{{ $label }}" @endif>
        @foreach ($tabs as $tab)
            <button
                type="button"
                class="me-tabs__tab"
                role="tab"
                id="{{ $uid }}-tab-{{ $tab['key'] }}"
                data-me-tab="{{ $tab['key'] }}"
                aria-controls="{{ $uid }}-panel-{{ $tab['key'] }}"
                aria-selected="{{ $tab['key'] === $active ? 'true' : 'false' }}"
                tabindex="{{ $tab['key'] === $active ? 0 : -1 }}"
            >
                @isset($tab['icon'])
                    <x-me::icon :name="$tab['icon']" class="me-tabs__icon" />
                @endisset
                {{ $tab['label'] }}
            </button>
        @endforeach
    </div>

    @foreach ($tabs as $tab)
        <div
            class="me-tabs__panel"
            role="tabpanel"
            id="{{ $uid }}-panel-{{ $tab['key'] }}"
            data-me-tab-panel="{{ $tab['key'] }}"
            aria-labelledby="{{ $uid }}-tab-{{ $tab['key'] }}"
            tabindex="0"
            @if ($tab['key'] !== $active) hidden @endif
        >
            {{ ${$tab['key']} ?? '' }}
        </div>
    @endforeach
</div>

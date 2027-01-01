import { initTabs } from '@my-eyes/core'
import { defineComponent, h, onBeforeUnmount, onMounted, ref, useId, watch, type PropType } from 'vue'
import { MeIcon } from './primitives.js'

/**
 * Navigation components.
 *
 * Like the overlays, these carry real behaviour — selection and the arrow
 * keys — and none of it is restated here. The component renders the markup the
 * Blade equivalent renders and binds its own element through `@my-eyes/core`,
 * so tabs behave identically in Blade, Vue and React.
 *
 * @see docs/features/vue-package.md
 */

/** One tab: a key, a visible label and, optionally, a leading icon. */
export type Tab = { key: string; label: string; icon?: string }

/**
 * Tabs over switchable panels. The panel of each tab is a slot named by its
 * key; every panel stays mounted, so a form keeps its state across a switch.
 *
 *   <MeTabs :tabs="tabs" label="Sections" v-model="current">
 *     <template #overview>…</template>
 *     <template #network>…</template>
 *   </MeTabs>
 */
export const MeTabs = defineComponent({
    name: 'MeTabs',

    props: {
        tabs: { type: Array as PropType<Tab[]>, required: true },
        /** Names the tablist for assistive technology. */
        label: { type: String, default: null },
        /** The selected key. Optional: tabs work uncontrolled, starting on the first. */
        modelValue: { type: String, default: null },
    },

    emits: { 'update:modelValue': (_key: string) => true },

    setup(props, { slots, emit, attrs }) {
        const id = useId()
        const host = ref<HTMLElement | null>(null)
        const selected = ref(props.modelValue ?? props.tabs[0]?.key ?? '')
        let observer: MutationObserver | null = null

        onMounted(() => {
            if (!host.value) {
                return
            }

            initTabs(host.value)

            // The binding records the selection in data-me-selected; watching it
            // keeps the rendered markup and any v-model in step without
            // duplicating the selection logic here.
            observer = new MutationObserver(() => {
                const key = host.value?.dataset.meSelected
                if (key && key !== selected.value) {
                    selected.value = key
                    emit('update:modelValue', key)
                }
            })

            observer.observe(host.value, { attributes: true, attributeFilter: ['data-me-selected'] })
        })

        onBeforeUnmount(() => observer?.disconnect())

        // A change from the parent selects that tab through the same click path.
        watch(
            () => props.modelValue,
            (key) => {
                if (key && key !== selected.value) {
                    host.value?.querySelector<HTMLElement>(`[data-me-tab="${key}"]`)?.click()
                }
            },
        )

        return () =>
            h('div', { ...attrs, ref: host, class: 'me-tabs', 'data-me-tabs': '', 'data-me-selected': selected.value }, [
                h(
                    'div',
                    { class: 'me-tabs__list', role: 'tablist', 'aria-label': props.label },
                    props.tabs.map((tab) =>
                        h(
                            'button',
                            {
                                key: tab.key,
                                type: 'button',
                                class: 'me-tabs__tab',
                                role: 'tab',
                                id: `${id}-tab-${tab.key}`,
                                'data-me-tab': tab.key,
                                'aria-controls': `${id}-panel-${tab.key}`,
                                'aria-selected': String(tab.key === selected.value),
                                tabindex: tab.key === selected.value ? 0 : -1,
                            },
                            [tab.icon ? h(MeIcon, { name: tab.icon, class: 'me-tabs__icon' }) : null, tab.label],
                        ),
                    ),
                ),
                ...props.tabs.map((tab) =>
                    h(
                        'div',
                        {
                            key: `panel-${tab.key}`,
                            class: 'me-tabs__panel',
                            role: 'tabpanel',
                            id: `${id}-panel-${tab.key}`,
                            'data-me-tab-panel': tab.key,
                            'aria-labelledby': `${id}-tab-${tab.key}`,
                            tabindex: 0,
                            hidden: tab.key !== selected.value,
                        },
                        slots[tab.key]?.(),
                    ),
                ),
            ])
    },
})

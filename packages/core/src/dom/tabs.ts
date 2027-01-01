import { bind } from './helpers.js'

/*
 * Tabs binding.
 *
 * Markup contract:
 *   <div class="me-tabs" data-me-tabs>
 *     <div class="me-tabs__list" role="tablist">
 *       <button class="me-tabs__tab" role="tab" data-me-tab="overview"
 *               id="x-tab-overview" aria-controls="x-panel-overview">…</button>
 *     </div>
 *     <div class="me-tabs__panel" role="tabpanel" data-me-tab-panel="overview"
 *          id="x-panel-overview" aria-labelledby="x-tab-overview">…</div>
 *   </div>
 *
 * The selected tab is the one with aria-selected="true", or data-me-selected on
 * the container, or the first. Selection, roving focus and the arrow keys all
 * live here, so Blade, Vue and React behave identically — each renderer only
 * emits the markup above and binds its own element through initTabs().
 */

const seen = new WeakSet<Element>()

export function initTabs(root: ParentNode = document): void {
    bind<HTMLElement>(root, '[data-me-tabs]', seen, setup)
}

function setup(container: HTMLElement): void {
    const list = container.querySelector<HTMLElement>('[role="tablist"]')
    const tabs = Array.from(container.querySelectorAll<HTMLElement>('[data-me-tab]'))

    if (!list || tabs.length === 0) {
        return
    }

    const keyOf = (tab: HTMLElement): string => tab.dataset.meTab ?? ''

    const panels = new Map<string, HTMLElement>()
    for (const panel of container.querySelectorAll<HTMLElement>('[data-me-tab-panel]')) {
        panels.set(panel.dataset.meTabPanel ?? '', panel)
    }
    const panelOf = (key: string): HTMLElement | undefined => panels.get(key)

    const select = (key: string, focus: boolean): void => {
        for (const tab of tabs) {
            const chosen = keyOf(tab) === key
            tab.setAttribute('aria-selected', String(chosen))
            tab.tabIndex = chosen ? 0 : -1
            panelOf(keyOf(tab))?.toggleAttribute('hidden', !chosen)
            if (chosen && focus) {
                tab.focus()
            }
        }

        container.dataset.meSelected = key
    }

    const current = (): number => tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')

    // The initial selection: an author's choice, then the container's, then the first.
    const initial = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')
    select(initial ? keyOf(initial) : (container.dataset.meSelected ?? keyOf(tabs[0]!)), false)

    list.addEventListener('click', (event: MouseEvent) => {
        const tab = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-me-tab]') : null
        if (tab) {
            select(keyOf(tab), false)
        }
    })

    list.addEventListener('keydown', (event: KeyboardEvent) => {
        const last = tabs.length - 1
        const now = current()
        const next = {
            ArrowRight: now >= last ? 0 : now + 1,
            ArrowLeft: now <= 0 ? last : now - 1,
            Home: 0,
            End: last,
        }[event.key]

        if (next === undefined) {
            return
        }

        event.preventDefault()
        select(keyOf(tabs[next]!), true)
    })
}

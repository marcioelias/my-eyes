import { beforeEach, describe, expect, it } from 'vitest'
import { initTabs } from '../src/dom/tabs.js'

/**
 * The tabs binding is the one source of tab behaviour: the Blade, Vue and React
 * components all render the same markup and call it. These cover what a screen
 * reader and the stylesheet see — which tab is selected, which panel is shown —
 * and the keyboard.
 */

function render(): HTMLElement {
    document.body.innerHTML = `
        <div class="me-tabs" data-me-tabs>
            <div class="me-tabs__list" role="tablist">
                <button class="me-tabs__tab" role="tab" data-me-tab="a" aria-controls="p-a">A</button>
                <button class="me-tabs__tab" role="tab" data-me-tab="b" aria-controls="p-b">B</button>
                <button class="me-tabs__tab" role="tab" data-me-tab="c" aria-controls="p-c">C</button>
            </div>
            <div class="me-tabs__panel" role="tabpanel" data-me-tab-panel="a" id="p-a">PA</div>
            <div class="me-tabs__panel" role="tabpanel" data-me-tab-panel="b" id="p-b">PB</div>
            <div class="me-tabs__panel" role="tabpanel" data-me-tab-panel="c" id="p-c">PC</div>
        </div>`

    initTabs(document)

    return document.querySelector<HTMLElement>('[data-me-tabs]')!
}

const tab = (key: string): HTMLButtonElement => document.querySelector<HTMLButtonElement>(`[data-me-tab="${key}"]`)!
const panel = (key: string): HTMLElement => document.querySelector<HTMLElement>(`[data-me-tab-panel="${key}"]`)!

describe('tabs', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('selects the first tab and shows only its panel', () => {
        const container = render()

        expect(tab('a').getAttribute('aria-selected')).toBe('true')
        expect(tab('a').tabIndex).toBe(0)
        expect(tab('b').tabIndex).toBe(-1)
        expect(panel('a').hidden).toBe(false)
        expect(panel('b').hidden).toBe(true)
        expect(container.dataset.meSelected).toBe('a')
    })

    it('switches on click', () => {
        const container = render()

        tab('b').click()

        expect(tab('b').getAttribute('aria-selected')).toBe('true')
        expect(tab('a').getAttribute('aria-selected')).toBe('false')
        expect(panel('a').hidden).toBe(true)
        expect(panel('b').hidden).toBe(false)
        expect(container.dataset.meSelected).toBe('b')
    })

    it('moves with the arrow keys and wraps around', () => {
        const container = render()
        const list = container.querySelector<HTMLElement>('[role="tablist"]')!

        list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
        expect(container.dataset.meSelected).toBe('b')

        list.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
        expect(container.dataset.meSelected).toBe('c')

        // From the last, ArrowRight wraps to the first.
        list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
        expect(container.dataset.meSelected).toBe('a')

        // And the selected tab holds the focus, so the keyboard stays on the list.
        expect(document.activeElement).toBe(tab('a'))
    })

    it('honours a tab marked selected in the markup', () => {
        document.body.innerHTML = `
            <div class="me-tabs" data-me-tabs>
                <div role="tablist">
                    <button role="tab" data-me-tab="a" aria-controls="p-a">A</button>
                    <button role="tab" data-me-tab="b" aria-controls="p-b" aria-selected="true">B</button>
                </div>
                <div data-me-tab-panel="a" id="p-a">PA</div>
                <div data-me-tab-panel="b" id="p-b">PB</div>
            </div>`

        initTabs(document)

        expect(panel('b').hidden).toBe(false)
        expect(panel('a').hidden).toBe(true)
    })
})

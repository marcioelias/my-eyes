import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { initFilterPanels } from '../src/dom/filters.js'

const css = (name: string): string =>
    readFileSync(resolve(__dirname, `../css/components/${name}.css`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

/** Body of the first rule whose selector is exactly this one. */
const rule = (sheet: string, selector: string): string => {
    const found = [...sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(([, name]) => name.trim() === selector)

    return found?.[2] ?? ''
}

describe('custom select panel', () => {
    it('is visible at once when opened, so the search field can take focus', () => {
        // jsdom focuses hidden elements; browsers do not. Only the stylesheet can regress this.
        expect(rule(css('select-custom'), ".me-select-field[data-open='true'] .me-select-panel")).toMatch(/visibility 0s/)
    })
})

describe('filter panel', () => {
    afterEach(() => document.body.replaceChildren())

    const open = (): { wrap: HTMLElement; click: (selector: string) => void } => {
        document.body.innerHTML = `
            <div data-me-filters-wrap>
                <button data-me-filters-trigger></button>
                <div data-me-filters-panel>
                    <button data-me-filter-clear></button>
                    <button data-me-filter-apply></button>
                </div>
            </div>`
        initFilterPanels()

        const click = (selector: string): void => document.querySelector<HTMLElement>(selector)?.click()
        click('[data-me-filters-trigger]')

        return { wrap: document.querySelector<HTMLElement>('[data-me-filters-wrap]')!, click }
    }

    it('closes when the filters are applied', () => {
        const { wrap, click } = open()
        expect(wrap.dataset.open).toBe('true')

        click('[data-me-filter-apply]')
        expect(wrap.dataset.open).toBe('false')
    })

    it('stays open when the filters are cleared', () => {
        const { wrap, click } = open()

        click('[data-me-filter-clear]')
        expect(wrap.dataset.open).toBe('true')
    })

    it('is not clipped by the table shell while open', () => {
        expect(rule(css('table'), ".me-table-shell:has(.me-filters-wrap[data-open='true'])")).toMatch(/overflow: visible/)
    })
})

import { beforeEach, describe, expect, it } from 'vitest'
import { initNumericInputs } from '../src/dom/numeric-input.js'

/** MutationObserver callbacks run in a microtask. */
const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve))

function mount(value: string, attributes = ''): { display: HTMLInputElement; hidden: HTMLInputElement } {
    document.body.innerHTML = `
        <div data-me-numeric data-locale="pt-BR" data-decimals="2" ${attributes}>
            <input type="text" data-me-numeric-display />
            <button type="button" data-me-step-up></button>
            <button type="button" data-me-step-down></button>
            <input type="hidden" data-me-numeric-value value="${value}" />
        </div>`

    initNumericInputs()

    return {
        display: document.querySelector<HTMLInputElement>('[data-me-numeric-display]')!,
        hidden: document.querySelector<HTMLInputElement>('[data-me-numeric-value]')!,
    }
}

function type(display: HTMLInputElement, text: string): void {
    display.value = text
    display.dispatchEvent(new Event('input', { bubbles: true }))
}

describe('numeric input', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('redraws when the application changes the raw value', async () => {
        const { display, hidden } = mount('100')
        expect(display.value).toBe('100,00')

        hidden.value = '2946.09'
        await settle()

        expect(display.value).toBe('2.946,09')
    })

    it('redraws when the attribute is patched, as a DOM morph does', async () => {
        const { display, hidden } = mount('100')

        hidden.setAttribute('value', '7.5')
        await settle()

        expect(display.value).toBe('7,50')
    })

    it('clears when the application resets the value, even right after typing', async () => {
        const { display, hidden } = mount('')

        type(display, '12,5')
        hidden.value = ''
        await settle()

        expect(display.value).toBe('')
    })

    it('leaves the text alone while typing', async () => {
        const { display, hidden } = mount('')

        type(display, '1234,5')
        await settle()
        expect(hidden.value).toBe('1234.5')

        // The application echoing the same number in another notation.
        hidden.value = '1234.50'
        await settle()

        expect(display.value).toBe('1234,5')
    })

    it('fires no change event for a value it did not commit', async () => {
        const { hidden } = mount('1')
        let changes = 0
        hidden.addEventListener('change', () => changes++)

        hidden.value = '2'
        await settle()

        expect(changes).toBe(0)
    })

    it('updates the stepper limits along with the value', async () => {
        const { hidden } = mount('1', 'data-max="10"')
        const up = document.querySelector<HTMLButtonElement>('[data-me-step-up]')!
        expect(up.disabled).toBe(false)

        hidden.value = '10'
        await settle()

        expect(up.disabled).toBe(true)
    })
})

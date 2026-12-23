import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { MeSelectField } from '../src/index.js'

/**
 * The wrapper must wire its own host (the core binding used to look only at
 * descendants) and must follow props that change after mounting.
 */

const settle = async (): Promise<void> => {
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 0))
}

const label = (wrapper: ReturnType<typeof mount>): string =>
    wrapper.find('[data-me-select-value]').text()

const hidden = (wrapper: ReturnType<typeof mount>): string[] =>
    wrapper.findAll('[data-me-select-inputs] input').map((input) => (input.element as HTMLInputElement).value)

const options = [
    { value: '1', label: 'Food' },
    { value: '2', label: 'Housing' },
]

describe('MeSelectField', () => {
    it('initialises its own host when mounted on its own', async () => {
        const wrapper = mount(MeSelectField, { props: { name: 'category', modelValue: '2', options } })
        await settle()

        expect(label(wrapper)).toBe('Housing')
        expect(hidden(wrapper)).toEqual(['2'])
        expect(wrapper.findAll('[role=option]')).toHaveLength(2)
    })

    it('keeps the selected label when the placeholder changes later', async () => {
        const wrapper = mount(MeSelectField, { props: { name: 'category', modelValue: '2', options, placeholder: 'ui.none' } })
        await settle()

        await wrapper.setProps({ placeholder: '—' })
        await settle()

        expect(label(wrapper)).toBe('Housing')
    })

    it('follows options and value set from outside', async () => {
        const wrapper = mount(MeSelectField, { props: { name: 'category', modelValue: '2', options } })
        await settle()

        await wrapper.setProps({ options: [{ value: '9', label: 'Salary' }], modelValue: '9' })
        await settle()

        expect(label(wrapper)).toBe('Salary')
        expect(hidden(wrapper)).toEqual(['9'])
        expect(wrapper.findAll('[role=option]').map((option) => option.text())).toEqual(['Salary'])

        await wrapper.setProps({ modelValue: '' })
        await settle()

        expect(label(wrapper)).toBe(wrapper.find('[data-me-select]').attributes('data-placeholder'))
        expect(hidden(wrapper)).toEqual([])
    })

    it('reports a choice made in the list', async () => {
        const wrapper = mount(MeSelectField, { props: { name: 'category', modelValue: '', options } })
        await settle()

        wrapper.findAll('[role=option]')[0].element.dispatchEvent(new Event('click', { bubbles: true }))
        await settle()

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1'])
        expect(label(wrapper)).toBe('Food')
    })

    it('does not choose an option when a finger lands on it to scroll', async () => {
        const wrapper = mount(MeSelectField, { props: { name: 'category', modelValue: '', options } })
        await settle()

        const option = wrapper.findAll('[role=option]')[0].element
        option.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        option.dispatchEvent(new Event('pointercancel', { bubbles: true }))
        await settle()

        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('focuses the search field as it opens', async () => {
        const wrapper = mount(MeSelectField, { attachTo: document.body, props: { name: 'category', modelValue: '', options } })
        await settle()

        ;(wrapper.find('[data-me-select-trigger]').element as HTMLElement).click()

        expect(document.activeElement).toBe(wrapper.find('[data-me-select-search]').element)
        wrapper.unmount()
    })
})

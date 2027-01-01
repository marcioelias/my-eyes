'use client'

import { initTabs, type IconName } from '@my-eyes/core'
import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from './cx.js'
import { MeIcon } from './primitives.js'

/**
 * Navigation components.
 *
 * Like the overlays, these carry real behaviour — selection and the arrow
 * keys — and none of it is restated here. Each renders the markup the Blade
 * equivalent renders and binds its own element through `@my-eyes/core`, so tabs
 * behave identically in Blade, Vue and React.
 *
 * @see docs/features/react-package.md
 */

/** One tab: a key, a visible label, an optional icon and its panel. */
export interface Tab {
    key: string
    label: string
    icon?: string
    panel?: ReactNode
}

export interface MeTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
    tabs: Tab[]
    /** Names the tablist for assistive technology. */
    label?: string
    /** The selected key. Optional: tabs work uncontrolled, starting on the first. */
    value?: string
    onValueChange?: (key: string) => void
}

/**
 * Tabs over switchable panels. Every panel stays mounted, so a form keeps its
 * state across a switch.
 */
export function MeTabs({ tabs, label, value, onValueChange, className, ...rest }: MeTabsProps) {
    const id = useId()
    const host = useRef<HTMLDivElement | null>(null)
    const notify = useRef(onValueChange)
    notify.current = onValueChange
    const [selected, setSelected] = useState(value ?? tabs[0]?.key ?? '')

    useEffect(() => {
        const element = host.current

        if (!element) {
            return
        }

        initTabs(element)

        // The binding records the selection in data-me-selected; watching it
        // keeps React's state and any controlled value in step without
        // duplicating the selection logic here.
        const observer = new MutationObserver(() => {
            const key = element.dataset.meSelected
            if (key) {
                setSelected(key)
                notify.current?.(key)
            }
        })

        observer.observe(element, { attributes: true, attributeFilter: ['data-me-selected'] })

        return () => observer.disconnect()
    }, [])

    // A change from the parent selects that tab through the same click path.
    useEffect(() => {
        if (value && value !== selected) {
            host.current?.querySelector<HTMLElement>(`[data-me-tab="${value}"]`)?.click()
        }
    }, [value])

    return (
        <div
            ref={host}
            className={cx('me-tabs', className)}
            data-me-tabs=""
            data-me-selected={selected}
            {...rest}
        >
            <div className="me-tabs__list" role="tablist" aria-label={label}>
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        className="me-tabs__tab"
                        role="tab"
                        id={`${id}-tab-${tab.key}`}
                        data-me-tab={tab.key}
                        aria-controls={`${id}-panel-${tab.key}`}
                        aria-selected={tab.key === selected}
                        tabIndex={tab.key === selected ? 0 : -1}
                    >
                        {tab.icon ? <MeIcon name={tab.icon as IconName} className="me-tabs__icon" /> : null}
                        {tab.label}
                    </button>
                ))}
            </div>
            {tabs.map((tab) => (
                <div
                    key={`panel-${tab.key}`}
                    className="me-tabs__panel"
                    role="tabpanel"
                    id={`${id}-panel-${tab.key}`}
                    data-me-tab-panel={tab.key}
                    aria-labelledby={`${id}-tab-${tab.key}`}
                    tabIndex={0}
                    hidden={tab.key !== selected}
                >
                    {tab.panel}
                </div>
            ))}
        </div>
    )
}

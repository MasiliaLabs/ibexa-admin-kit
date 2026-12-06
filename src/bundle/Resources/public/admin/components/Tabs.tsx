import React, { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { tabAfterKey } from '../internal/tabsNav';

export interface TabItem {
    id: string;
    label: string;
    content: ReactNode;
}

export interface TabsProps {
    tabs: TabItem[];
    active: string;
    onChange: (id: string) => void;
    label: string;
    /** Keep a panel mounted (hidden) once it has been shown, so that what it loaded and what the person typed survive a change of tab. By default only the active panel exists. */
    keepMounted?: boolean;
}

/**
 * The admin's tabs: the rounded tab with its corner, and the panel of the active one below. The tabs and the panel are one block: the panel
 * overlaps the bottom border of the tab by a pixel, so a page that lays its content out with a gap (a flex column) must not put the gap between them.
 */
export function Tabs({ tabs, active, onChange, label, keepMounted = false }: TabsProps): React.ReactElement {
    const group = useId();
    const [shown, setShown] = useState<ReadonlySet<string>>(() => new Set([active]));
    if (!shown.has(active)) {
        setShown(new Set([...shown, active]));
    }
    const refs = useRef(new Map<string, HTMLAnchorElement>());
    const ids = tabs.map((tab) => tab.id);

    const onKeyDown = (event: React.KeyboardEvent): void => {
        const next = tabAfterKey(ids, active, event.key);
        if (next !== null) {
            event.preventDefault();
            onChange(next);
            refs.current.get(next)?.focus();
        }
    };

    return (
        <div className="masilia-kit-tabs">
            <div className="ibexa-header">
                <div className="ibexa-tabs">
                    <ul className="nav nav-tabs ibexa-tabs__list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
                        {tabs.map((tab) => {
                            const isActive = tab.id === active;

                            return (
                                <li className={`nav-item ibexa-tabs__tab${isActive ? ' ibexa-tabs__tab--active' : ''}`} key={tab.id} role="presentation">
                                    <a
                                        ref={(element) => { if (element !== null) { refs.current.set(tab.id, element); } else { refs.current.delete(tab.id); } }}
                                        id={`${group}-tab-${tab.id}`}
                                        className={`nav-link ibexa-tabs__link${isActive ? ' active' : ''}`}
                                        href={`#${group}-panel-${tab.id}`}
                                        role="tab"
                                        aria-selected={isActive}
                                        aria-controls={`${group}-panel-${tab.id}`}
                                        tabIndex={isActive ? 0 : -1}
                                        onClick={(event) => { event.preventDefault(); onChange(tab.id); }}
                                    >
                                        {tab.label}
                                    </a>
                                    <svg className="ibexa-tabs__tab-corner" width="44" height="50" viewBox="0 0 44 50" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                        <path className="ibexa-svg-tab-corner-border" d="M0.0436401 1H0.458984C11.8221 1 22.21 7.42007 27.2918 17.5836L43 49H0.0436401" strokeWidth="2" />
                                        <path className="ibexa-svg-tab-corner-inside" d="M0 49V1C14.8 0.600001 23.8333 10.8333 26.5 16L43 49H0Z" />
                                    </svg>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
            <div className="tab-content ibexa-tab-content">
                {tabs.map((tab) => (
                    <div
                        key={tab.id}
                        id={`${group}-panel-${tab.id}`}
                        className={`tab-pane ibexa-tab-content__pane${tab.id === active ? ' active' : ''}`}
                        role="tabpanel"
                        aria-labelledby={`${group}-tab-${tab.id}`}
                        hidden={tab.id !== active}
                    >
                        {tab.id === active || (keepMounted && shown.has(tab.id)) ? tab.content : null}
                    </div>
                ))}
            </div>
        </div>
    );
}

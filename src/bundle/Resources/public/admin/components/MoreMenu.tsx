import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { buttonClassName } from '../lib/buttons';
import { IconSvg } from './IconSvg';
import { PopupMenu, PopupMenuContext } from './PopupMenu';

export interface MoreMenuProps {
    /** What the three dots are for: their name and the name of the list they open */
    label: string;
    /** The actions: `PopupMenuItem`s */
    children: ReactNode;
}

/**
 * The "more" button of the admin's tables and context menus (three dots) and the popup menu it opens under it, ending at their end edge: the
 * secondary actions of a row. The menu is drawn in the body of the page, fixed under the dots (above them when there is no room below): a
 * table scrolls and cuts off what is inside it, and the next row paints over it. Escape and a press outside close it, and so does a scroll of the
 * page or choosing an action.
 */
export function MoreMenu({ label, children }: MoreMenuProps): React.ReactElement {
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const toggle = useRef<HTMLButtonElement>(null);
    const host = useRef<HTMLDivElement>(null);
    const menuId = useId();
    const close = useCallback(() => setOpen(false), []);
    const context = useMemo(() => ({ close }), [close]);

    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const outside = (event: MouseEvent): void => {
            const target = event.target as Node;
            if (!root.current?.contains(target) && !host.current?.contains(target)) {
                close();
            }
        };
        const escape = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                close();
                toggle.current?.focus();
            }
        };
        // Where "fixed" starts depends on the ancestors, so the menu is measured where it falls and moved.
        const put = (): void => {
            const menu = host.current?.querySelector<HTMLElement>('.ibexa-popup-menu');
            const dots = toggle.current?.getBoundingClientRect();
            if (menu === null || menu === undefined || dots === undefined) {
                return;
            }
            menu.style.position = 'fixed';
            menu.style.inset = '0 auto auto 0';
            menu.style.zIndex = '1100';
            const origin = menu.getBoundingClientRect();
            const rtl = getComputedStyle(menu).direction === 'rtl';
            const below = dots.bottom + 4;
            const top = below + origin.height > window.innerHeight && dots.top - 4 - origin.height >= 0 ? dots.top - 4 - origin.height : below;
            menu.style.top = `${top - origin.y}px`;
            menu.style.left = `${(rtl ? dots.left : dots.right - origin.width) - origin.x}px`;
            // What the menu's own margins and borders add is measured too: it ends where the dots end (starts where they start, right to left)
            const placed = menu.getBoundingClientRect();
            menu.style.left = `${parseFloat(menu.style.left) + (rtl ? dots.left - placed.left : dots.right - placed.right)}px`;
        };
        put();
        document.addEventListener('mousedown', outside);
        document.addEventListener('keydown', escape);
        window.addEventListener('resize', put);
        window.addEventListener('scroll', close, true);

        return () => {
            document.removeEventListener('mousedown', outside);
            document.removeEventListener('keydown', escape);
            window.removeEventListener('resize', put);
            window.removeEventListener('scroll', close, true);
        };
    }, [open, close]);

    return (
        <div ref={root} className="masilia-kit-more">
            <button
                ref={toggle}
                type="button"
                className={`${buttonClassName('ghost', { noText: true })} masilia-kit-more__toggle`}
                title={label}
                aria-label={label}
                aria-haspopup="true"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((value) => !value)}
            >
                <IconSvg name="more" />
            </button>
            {open ? createPortal(
                <div ref={host} className="masilia-kit-more__menu">
                    <PopupMenuContext.Provider value={context}><PopupMenu id={menuId} label={label}>{children}</PopupMenu></PopupMenuContext.Provider>
                </div>,
                document.body,
            ) : null}
        </div>
    );
}

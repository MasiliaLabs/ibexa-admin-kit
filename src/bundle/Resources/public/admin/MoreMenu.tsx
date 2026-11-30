import React, { useCallback, useId, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { buttonClassName } from './buttons';
import { IconSvg } from './IconSvg';
import { PopupMenu, PopupMenuContext } from './PopupMenu';
import { useDismissable } from './useDismissable';

interface MoreMenuProps {
    /** What the three dots are for: their name and the name of the list they open */
    label: string;
    /** The actions: `PopupMenuItem`s */
    children: ReactNode;
}

/**
 * The "more" button of the admin's tables and context menus (three dots) and the popup menu it opens under it, from its end edge: the
 * secondary actions of a row. Escape and a press outside close it, and so does tabbing out of it or choosing an action.
 */
export function MoreMenu({ label, children }: MoreMenuProps): React.ReactElement {
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const menuId = useId();
    const close = useCallback(() => setOpen(false), []);
    const dismiss = useCallback((reason: 'outside' | 'escape') => {
        setOpen(false);
        if (reason === 'escape') {
            root.current?.querySelector<HTMLElement>('.masilia-kit-more__toggle')?.focus();
        }
    }, []);
    useDismissable(open, root, dismiss);
    const context = useMemo(() => ({ close }), [close]);

    return (
        <div
            ref={root}
            className="masilia-kit-more"
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    close();
                }
            }}
        >
            <button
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
            {open ? <PopupMenuContext.Provider value={context}><PopupMenu id={menuId} label={label}>{children}</PopupMenu></PopupMenuContext.Provider> : null}
        </div>
    );
}

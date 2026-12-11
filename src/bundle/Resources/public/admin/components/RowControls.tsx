import React, { useEffect, useRef } from 'react';

export interface RowCheckboxProps {
    checked: boolean;
    onChange: () => void;
    /** What the box chooses, for assistive technology: it has no visible label (the row is its label) */
    label: string;
    /** "Some of the rows are chosen": the box of a header that selects them all */
    indeterminate?: boolean;
    disabled?: boolean;
    /** Other classes the input carries (for the styles that hang on it) */
    className?: string;
}

/** The checkbox of a row of a table or a tree, in the admin's markup (`ibexa-input--checkbox`): no label, the row says what it is. */
export function RowCheckbox({ checked, onChange, label, indeterminate = false, disabled, className = '' }: RowCheckboxProps): React.ReactElement {
    const input = useRef<HTMLInputElement>(null);
    useEffect(() => {
        if (input.current !== null) {
            input.current.indeterminate = indeterminate;
        }
    });

    return <input ref={input} type="checkbox" className={`ibexa-input ibexa-input--checkbox ${className}`.trim()} checked={checked} disabled={disabled} aria-label={label} onChange={onChange} />;
}

export interface RowRadioProps {
    checked: boolean;
    onChange: () => void;
    /** What the button chooses, for assistive technology: it has no visible label (the row is its label) */
    label: string;
    disabled?: boolean;
    /** Other classes the input carries (for the styles that hang on it) */
    className?: string;
}

/** The radio button of a row of a list or a tree, in the admin's markup (`ibexa-input--radio`): no label, the row says what it is. */
export function RowRadio({ checked, onChange, label, disabled, className = '' }: RowRadioProps): React.ReactElement {
    return <input type="radio" className={`ibexa-input ibexa-input--radio ${className}`.trim()} checked={checked} disabled={disabled} aria-label={label} onChange={onChange} />;
}

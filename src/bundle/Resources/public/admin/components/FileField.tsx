import React, { useId, useRef } from 'react';
import type { DragEvent } from 'react';

import { FieldFrame } from './Field';
import { formatFileSize, rejectionOf } from '../internal/fileField';
import type { Rejection } from '../internal/fileField';

export type FileRejection = Rejection;

export interface FileFieldProps {
    label: string;
    /** The file that is chosen, or `null` */
    file: File | null;
    /** Gets the file the visitor picked or dropped (only a file that fits `accept` and `maxSize`), or `null` when it is removed */
    onChange: (file: File | null) => void;
    /** A file that does not fit: say why to the visitor (`error` is the place) */
    onReject?: (file: File, reason: FileRejection) => void;
    /** The `accept` of an `<input type="file">`: extensions (".txt"), types ("text/plain") and families ("image/*") */
    accept?: string;
    /** In bytes; 0 or unset for no limit */
    maxSize?: number;
    /** "Drag and drop file" */
    dropText: string;
    /** "or" */
    orText: string;
    /** "Upload file" */
    buttonText: string;
    /** "Remove file" */
    removeText: string;
    /** What is said under the drop area, e.g. "Max file size: 2 MB" */
    limitText?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
}

/** A file to upload, drawn as the admin draws its file fields (the drop area of the binary file and image fields). */
export function FileField({ label, file, onChange, onReject, accept, maxSize, dropText, orText, buttonText, removeText, limitText, hint, error, disabled, required }: FileFieldProps): React.ReactElement {
    const id = useId();
    const input = useRef<HTMLInputElement>(null);

    const take = (picked: File | undefined) => {
        if (picked === undefined || disabled === true) {
            return;
        }
        const reason = rejectionOf(picked, accept, maxSize);
        if (reason !== null) {
            onReject?.(picked, reason);

            return;
        }
        onChange(picked);
    };
    const drop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        take(event.dataTransfer.files[0]);
    };

    return (
        <FieldFrame id={id} label={label} required={required} error={error} hint={hint}>
            <div className={`ibexa-field-edit--with-preview${error !== undefined ? ' is-invalid' : ''}`}>
                <div className="ibexa-field-edit__data" onDragOver={(event) => event.preventDefault()} onDrop={drop}>
                    <div className="ibexa-data-source">
                        {file === null ? (
                            <>
                                <div className="ibexa-data-source__message--main">{dropText}</div>
                                <div className="ibexa-data-source__message--separator">{orText}</div>
                            </>
                        ) : (
                            <div className="ibexa-data-source__message--main" title={file.name}>
                                {file.name} <span className="ibexa-data-source__message--filesize">({formatFileSize(file.size)})</span>
                            </div>
                        )}
                        <div className="ibexa-data-source__actions">
                            {file === null ? (
                                <button type="button" id={id} className="ibexa-data-source__btn-add btn ibexa-btn ibexa-btn--secondary" disabled={disabled} onClick={() => input.current?.click()}>
                                    <span className="ibexa-data-source__btn-label">{buttonText}</span>
                                </button>
                            ) : (
                                <button type="button" id={id} className="btn ibexa-btn ibexa-btn--secondary" disabled={disabled} onClick={() => onChange(null)}>
                                    <span className="ibexa-btn__label">{removeText}</span>
                                </button>
                            )}
                        </div>
                        {limitText !== undefined ? <div className="ibexa-data-source__message--filesize">{limitText}</div> : null}
                        <input
                            ref={input}
                            type="file"
                            hidden
                            accept={accept}
                            disabled={disabled}
                            onChange={(event) => {
                                take(event.target.files?.[0]);
                                event.target.value = '';
                            }}
                        />
                    </div>
                </div>
            </div>
        </FieldFrame>
    );
}

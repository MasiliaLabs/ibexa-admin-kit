/** What the file field does with a file the visitor picked or dropped: pure, so it is tested without a page. */

export interface PickedFile {
    name: string;
    type: string;
    size: number;
}

export type Rejection = 'type' | 'size';

/**
 * Whether a file fits the `accept` attribute of an `<input type="file">`: a comma-separated list of extensions (".txt"), exact
 * types ("text/plain") and type families ("image/*"). An empty list accepts everything.
 */
export function matchesAccept(file: Pick<PickedFile, 'name' | 'type'>, accept: string | undefined): boolean {
    const rules = (accept ?? '').split(',').map((rule) => rule.trim().toLowerCase()).filter((rule) => rule !== '');
    if (rules.length === 0) {
        return true;
    }
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();

    return rules.some((rule) => {
        if (rule.startsWith('.')) {
            return name.endsWith(rule);
        }
        if (rule.endsWith('/*')) {
            return type.startsWith(rule.slice(0, -1));
        }

        return type === rule;
    });
}

/** Why a file is refused, or `null` when it fits (`maxSize` in bytes, 0 or unset for no limit). */
export function rejectionOf(file: PickedFile, accept: string | undefined, maxSize: number | undefined): Rejection | null {
    if (!matchesAccept(file, accept)) {
        return 'type';
    }
    if (maxSize !== undefined && maxSize > 0 && file.size > maxSize) {
        return 'size';
    }

    return null;
}

/** A size for people: "512 B", "1.5 KB", "2 MB". */
export function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    const units = ['KB', 'MB', 'GB'];
    let value = bytes / 1024;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024;
        unit += 1;
    }

    return `${Number.isInteger(value) ? value : value.toFixed(1)} ${units[unit]}`;
}

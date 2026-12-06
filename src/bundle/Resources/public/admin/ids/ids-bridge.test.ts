import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

/**
 * `ids/index.ts` reads the components of Ibexa's design system by name and casts them (`as unknown as`): TypeScript cannot see that a name
 * is gone. This test reads the sources of Ibexa that the kit is built against and fails when a name that `ids/index.ts` or `components/Pagination.tsx`
 * takes from it is no longer exported there. It needs the vendor folder of an Ibexa project (`composer install` of the kit has it):
 * MASILIA_IBEXA_VENDOR names it; without it, the folders around this package are tried, and the test is skipped when none has Ibexa
 * (the `design-system` job of the CI sets the variable: it is the one that runs it; the `admin` job, which has no Ibexa, skips it).
 */

const here = fileURLToPath(new URL('.', import.meta.url));
const assets = 'ibexa/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist';
const helpers = 'ibexa/admin-ui/src/bundle/Resources/public/js/scripts/helpers';

function vendor(): string | null {
    const named = process.env.MASILIA_IBEXA_VENDOR;
    if (named !== undefined && named !== '') {
        assert.ok(existsSync(join(named, assets)), `MASILIA_IBEXA_VENDOR=${named} has no ${assets}`);

        return named;
    }
    const candidates = [join(here, '../../../../../../vendor'), join(here, '../../../../../../../../../ibexa/vendor')];

    return candidates.find((folder) => existsSync(join(folder, assets))) ?? null;
}

function* files(folder: string): Generator<string> {
    for (const entry of readdirSync(folder)) {
        const path = join(folder, entry);
        if (statSync(path).isDirectory()) {
            yield* files(path);
        } else if (path.endsWith('.js')) {
            yield path;
        }
    }
}

function exportedByTheDesignSystem(root: string): Set<string> {
    const names = new Set<string>();
    for (const file of files(join(root, assets))) {
        for (const match of readFileSync(file, 'utf8').matchAll(/\bexports\.([A-Za-z0-9_]+) = |Object\.defineProperty\(exports, "([A-Za-z0-9_]+)"/g)) {
            names.add(match[1] ?? match[2]);
        }
    }

    return names;
}

const read = (file: string): string => readFileSync(join(here, file), 'utf8');
const root = vendor();
const skip = root === null ? 'no Ibexa vendor folder: set MASILIA_IBEXA_VENDOR' : false;

test('the components of the design system that ids/index.ts reads are still exported by Ibexa', { skip }, () => {
    const code = read('index.ts');
    const names = new Set<string>();
    for (const match of code.matchAll(/\bcomponents\.([A-Z][A-Za-z0-9]+)/g)) {
        names.add(match[1]);
    }
    for (const match of code.matchAll(/as unknown as \{ ([A-Z][A-Za-z0-9]+):/g)) {
        names.add(match[1]);
    }

    assert.ok(names.size >= 12, 'ids/index.ts reads the components of the design system by name: the pattern of this test no longer finds them');
    const exported = exportedByTheDesignSystem(root as string);
    const missing = [...names].filter((name) => !exported.has(name)).sort();

    assert.deepEqual(missing, [], 'Ibexa no longer exports these names of @ids-components: the kit must follow (ids/index.ts)');
});

test('the helper of the admin that Pagination reads still has what it takes', { skip }, () => {
    const used = [...read('../components/Pagination.tsx').matchAll(/as unknown as \{ ([A-Za-z0-9_]+):/g)].map((match) => match[1]);
    const helper = readFileSync(join(root as string, helpers, 'pagination.helper.js'), 'utf8');

    assert.ok(used.length > 0, 'components/Pagination.tsx reads a helper of the admin: the pattern of this test no longer finds it');
    for (const name of used) {
        assert.match(helper, new RegExp(`export \\{[^}]*\\b${name}\\b`), `pagination.helper no longer exports ${name}`);
    }
});

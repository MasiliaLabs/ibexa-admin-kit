import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

interface EntryPoint {
    source: string;
    modules?: Record<string, string[]>;
    bridge?: string[];
}

const here = fileURLToPath(new URL('.', import.meta.url));
const manifest = JSON.parse(readFileSync(join(here, 'public-api.json'), 'utf8')) as {
    entryPoints: Record<string, EntryPoint>;
    internal: string[];
};
const entries = Object.entries(manifest.entryPoints);

/** The source file of a module of the manifest, as a path without its extension (a module is `components/Alert`, `lib/http`). */
function source(module: string): string {
    const file = ['.ts', '.tsx'].map((extension) => join(here, module + extension)).find((path) => existsSync(path));
    assert.ok(file, `the module "${module}" of the manifest has no source`);

    return readFileSync(file, 'utf8');
}

function exportsOf(code: string): string[] {
    const names = new Set<string>();
    for (const match of code.matchAll(/^export (?:declare )?(?:async )?(?:const|function|class|type|interface|enum) ([A-Za-z0-9_]+)/gm)) {
        names.add(match[1]);
    }
    for (const match of code.matchAll(/^export \{([^}]*)\}/gm)) {
        for (const name of match[1].split(',')) {
            const trimmed = name.trim();
            if (trimmed !== '') {
                names.add(trimmed.split(' as ').pop() as string);
            }
        }
    }

    return [...names].sort();
}

/** Every .ts and .tsx file of the kit that is a module: not a test, not a declaration, not a barrel, not the helpers of the tests. */
function* modules(folder: string): Generator<string> {
    for (const entry of readdirSync(folder)) {
        const path = join(folder, entry);
        if (statSync(path).isDirectory()) {
            if (!['test-hooks', 'types', 'shims', 'node_modules'].includes(entry)) {
                yield* modules(path);
            }
        } else if (/\.tsx?$/.test(entry) && !entry.endsWith('.test.ts') && !entry.endsWith('.d.ts')) {
            yield relative(here, path).replace(/\.tsx?$/, '');
        }
    }
}

/** The files that only gather the modules of an entry point, and the gateway to the design system (declared by its names, not as a module). */
const barrels = ['index', 'lib/index', 'ids/index'];

test('every module of the kit is declared in an entry point or as internal, once', () => {
    const found = [...modules(here)].filter((module) => !barrels.includes(module)).sort();
    const declared = [...entries.flatMap(([, entry]) => Object.keys(entry.modules ?? {})), ...manifest.internal].sort();

    assert.deepEqual(declared, found, 'a new module must be put in public-api.json (an entry point, or internal)');
    assert.equal(new Set(declared).size, declared.length, 'a module is in one list only');
});

test('a module of an entry point exports exactly the names that the manifest promises', () => {
    for (const [entry, { modules: listed = {} }] of entries) {
        for (const [module, names] of Object.entries(listed)) {
            assert.deepEqual(exportsOf(source(module)), names.slice().sort(), `${entry}: the exports of ${module} are not those of public-api.json: a change of the API is made on purpose, in both`);
        }
    }
});

test('the barrel of an entry point re-exports its modules and nothing else', () => {
    for (const [entry, { source: barrel, modules: listed = {} }] of entries) {
        if (!barrel.endsWith('index.ts') || Object.keys(listed).some((module) => module + '.ts' === barrel)) {
            continue;
        }
        const code = readFileSync(join(here, barrel), 'utf8');
        const folder = barrel.includes('/') ? barrel.slice(0, barrel.lastIndexOf('/') + 1) : '';
        const reexported = [...code.matchAll(/^export \* from '\.\/([^']+)';$/gm)].map((match) => folder + match[1]).sort();

        assert.deepEqual(reexported, Object.keys(listed).sort(), `${entry}: ${barrel} re-exports what public-api.json lists, no more and no less`);
    }
});

test('the names of @masilia-admin-kit do not collide between modules', () => {
    const names = Object.values(manifest.entryPoints['@masilia-admin-kit'].modules ?? {}).flat();

    assert.equal(new Set(names).size, names.length, 'two modules export the same name: the barrel could not export both');
});

test('the gateway to the design system still exports every name that the kit promises from it', () => {
    const bridge = manifest.entryPoints['@masilia-admin-kit/ids'];
    const exported = exportsOf(source('ids/index'));

    assert.deepEqual((bridge.bridge ?? []).filter((name) => !exported.includes(name)), [], 'ids no longer exports a promised name');
});

test('the stylesheet of the kit is where the manifest says', () => {
    assert.ok(existsSync(join(here, manifest.entryPoints['@masilia-admin-kit/styles'].source)));
});

test('the manifest lists its names in order, without repeats', () => {
    for (const [entry, { modules: listed = {}, bridge = [] }] of entries) {
        for (const [module, names] of [...Object.entries(listed), [`${entry} (bridge)`, bridge] as [string, string[]]]) {
            assert.deepEqual(names, names.slice().sort(), `${module}: sorted`);
            assert.equal(new Set(names).size, names.length, `${module}: no repeats`);
        }
    }
});

test('/lib is not React: no module of it reads a component, a hook, the design system or the DOM libraries, and Node loads it', async () => {
    for (const module of Object.keys(manifest.entryPoints['@masilia-admin-kit/lib'].modules ?? {})) {
        const code = source(module);
        assert.doesNotMatch(code, /from ['"](?:react|react-dom)['"]/, `${module} imports React`);
        assert.doesNotMatch(code, /from ['"]\.\.\/(?:components|hooks|ids|internal)/, `${module} imports a part of the kit that is not /lib`);
    }
    const loaded = await import('./lib/index.ts');
    const promised = new Set(Object.values(manifest.entryPoints['@masilia-admin-kit/lib'].modules ?? {}).flat());

    assert.ok(Object.keys(loaded).length > 10, 'lib/index.ts exports nothing at run time');
    assert.deepEqual(Object.keys(loaded).filter((name) => !promised.has(name)), [], 'lib/index.ts exports a name that public-api.json does not promise');
});

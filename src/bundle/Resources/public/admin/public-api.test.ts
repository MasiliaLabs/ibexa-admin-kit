import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const manifest = JSON.parse(readFileSync(new URL('./public-api.json', import.meta.url), 'utf8')) as {
    public: Record<string, string[]>;
    bridge: Record<string, string[]>;
    internal: string[];
};

const here = new URL('.', import.meta.url);

function source(module: string): string {
    const file = ['.ts', '.tsx'].map((extension) => new URL(module + extension, here)).find((url) => existsSync(url));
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

test('every module of the kit is declared public, bridge or internal, once', () => {
    const modules = readdirSync(here)
        .filter((file) => /\.tsx?$/.test(file) && !file.endsWith('.test.ts') && !file.endsWith('.d.ts'))
        .map((file) => file.replace(/\.tsx?$/, ''))
        .sort();
    const declared = [...Object.keys(manifest.public), ...Object.keys(manifest.bridge), ...manifest.internal];

    assert.deepEqual(declared.slice().sort(), modules, 'a new module must be put in public-api.json (public, bridge or internal)');
    assert.equal(new Set(declared).size, declared.length, 'a module is in one list only');
});

test('a public module exports exactly the names that the manifest promises', () => {
    for (const [module, names] of Object.entries(manifest.public)) {
        assert.deepEqual(exportsOf(source(module)), names.slice().sort(), `the exports of ${module} are not those of public-api.json: a change of the API is made on purpose, in both`);
    }
});

test('a bridge module still exports every name that the kit promises from it', () => {
    for (const [module, names] of Object.entries(manifest.bridge)) {
        const exported = exportsOf(source(module));
        assert.deepEqual(names.filter((name) => !exported.includes(name)), [], `${module} no longer exports a promised name`);
    }
});

test('the manifest lists its names in order, without repeats', () => {
    for (const [module, names] of [...Object.entries(manifest.public), ...Object.entries(manifest.bridge)]) {
        assert.deepEqual(names, names.slice().sort(), `${module}: sorted`);
        assert.equal(new Set(names).size, names.length, `${module}: no repeats`);
    }
});

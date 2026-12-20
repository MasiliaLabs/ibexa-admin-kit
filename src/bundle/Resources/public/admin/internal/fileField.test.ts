import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatFileSize, matchesAccept, rejectionOf } from './fileField';

test('an empty accept list takes every file', () => {
    assert.equal(matchesAccept({ name: 'a.bin', type: '' }, undefined), true);
    assert.equal(matchesAccept({ name: 'a.bin', type: '' }, ' , '), true);
});

test('extensions, exact types and families are matched, whatever the case', () => {
    const accept = '.txt,.CSV,text/plain,image/*';
    assert.equal(matchesAccept({ name: 'list.TXT', type: '' }, accept), true);
    assert.equal(matchesAccept({ name: 'list.csv', type: 'application/vnd.ms-excel' }, accept), true);
    assert.equal(matchesAccept({ name: 'notes', type: 'text/plain' }, accept), true);
    assert.equal(matchesAccept({ name: 'logo', type: 'image/png' }, accept), true);
    assert.equal(matchesAccept({ name: 'a.pdf', type: 'application/pdf' }, accept), false);
});

test('a file is refused for its type first, then for its size', () => {
    const file = { name: 'a.txt', type: 'text/plain', size: 2000 };
    assert.equal(rejectionOf(file, '.txt', 1000), 'size');
    assert.equal(rejectionOf(file, '.csv', 1000), 'type');
    assert.equal(rejectionOf(file, '.txt', 2000), null);
    assert.equal(rejectionOf(file, '.txt', 0), null);
    assert.equal(rejectionOf(file, undefined, undefined), null);
});

test('sizes are written for people', () => {
    assert.equal(formatFileSize(0), '0 B');
    assert.equal(formatFileSize(1023), '1023 B');
    assert.equal(formatFileSize(1536), '1.5 KB');
    assert.equal(formatFileSize(2 * 1024 * 1024), '2 MB');
});

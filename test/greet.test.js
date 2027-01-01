import assert from 'node:assert/strict';
import { test } from 'node:test';

import { greet } from '../src/greet.js';

test('greets the given name', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!');
});

test('greets the world when no name is given', () => {
  assert.equal(greet(), 'Hello, world!');
});

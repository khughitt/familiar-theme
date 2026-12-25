import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STATES, validateThemePack } from 'familiar-theme';
import { writePack } from './helpers/fixture.js';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

// writePack writes sprites/pip/<state>.png, so the example has to use member `pip`.
test('the README minimal pack validates as printed', async () => {
  const [, descriptor] = readme.match(/```yaml\n(spec-version: 2\n[\s\S]*?)```/) ?? [];
  assert.ok(descriptor, 'README.md has no yaml block starting with spec-version: 2');
  const pack = await validateThemePack(writePack({ descriptor }));
  assert.equal(pack.byRole.get('default'), 'pip');
});

test('the README layout names every state image', () => {
  for (const state of STATES) assert.ok(readme.includes(`${state}.png`), `${state}.png`);
});

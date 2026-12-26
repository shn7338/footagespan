import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { examples, path } from './lib/examples.mjs';
import { compute } from './lib/plan.mjs';

const cli = fileURLToPath(new URL('./cli.mjs', import.meta.url));
const run = (args, input = '') => spawnSync(process.execPath, [cli, ...args], {
  input, encoding:'utf8', timeout: 5000
});

for (const task of Object.keys(examples)) {
  test(task + ' works offline with the expected result and a reversible edit link', () => {
    const result = run([task,'--example','--link']);
    assert.equal(result.status, 0, result.stderr);
    const { editUrl, ...out } = JSON.parse(result.stdout);
    const url = new URL(editUrl);
    assert.equal(url.origin, 'https://footagespan.pages.dev');
    assert.equal(url.pathname, path[task]);
    assert.equal(url.search, '');
    assert.equal(url.hash.slice(0,3), '#p=');
    const input = JSON.parse(decodeURIComponent(url.hash.slice(3)));
    assert.deepEqual(input, examples[task]);
    assert.deepEqual(compute[task](input), out);
    const plain = run([task], JSON.stringify(input));
    assert.equal(plain.status,0);
    assert.deepEqual(JSON.parse(plain.stdout),out);
  });
}

test('unrelated input never reaches the editable URL', () => {
  const data = structuredClone(examples.plan);
  data.extra = 'DO_NOT_INCLUDE';
  data.groups[0].notes = 'DO_NOT_INCLUDE';
  data.groups[1].unrelatedNumber = 7788491;
  const result = run(['plan', '--link'], JSON.stringify(data));
  assert.equal(result.status, 0);
  assert.doesNotMatch(result.stdout, /DO_NOT_INCLUDE|7788491/);
});

test('bad data produces no URL or copied JSON', () => {
  for (const input of ['{"DO_NOT_INCLUDE"', '{"groups":[]}', JSON.stringify({...examples.plan,reservePct:100})]) {
    const result=run(['plan','--link'],input);
    assert.equal(result.status,1);
    assert.equal(result.stdout,'');
    assert.doesNotMatch(result.stderr,/DO_NOT_INCLUDE/);
  }
});

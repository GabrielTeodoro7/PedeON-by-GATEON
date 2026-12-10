import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const landing = read('landing.html');

test('landing is static and describes the prototype without calling external services', () => {
  assert.match(landing, /lang="pt-BR"/);
  assert.match(landing, /name="viewport"/);
  assert.match(landing, /Produto em desenvolvimento/i);
  assert.match(landing, /Projeto de Gabriel Teodoro/);
  assert.match(landing, /não faz cobranças nem entregas/);
  assert.doesNotMatch(landing, /<script\b|https?:\/\//i);
  assert.doesNotMatch(read('landing.css'), /@import|https?:\/\//i);
});

test('landing, demo and panel navigation refers to local files and real section IDs', () => {
  const targets = [...landing.matchAll(/href="([^"]+)"/g)].map(([, href]) => href);
  assert.ok(targets.includes('./index.html'));
  assert.ok(targets.includes('./painel.html'));
  for (const target of targets) {
    if (target.startsWith('#')) assert.ok(landing.includes('id="' + target.slice(1) + '"'), target);
    else assert.doesNotThrow(() => read(target.slice(2)), target);
  }
  const demo = read('index.html');
  assert.match(demo, /href="\.\/landing\.html"/);
  assert.match(demo, /href="\.\/painel\.html"/);
  assert.equal((demo.match(/id="app"/g) || []).length, 1);
});

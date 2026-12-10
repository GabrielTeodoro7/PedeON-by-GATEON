import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const build = fileURLToPath(new URL('../scripts/build-public-demo.mjs', import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'pedeon-test-'));
const dist = join(work, 'public');
function read(name) { return readFileSync(join(dist, name), 'utf8'); }
test.after(() => rmSync(work, { recursive: true, force: true }));
execFileSync(process.execPath, [build, dist]);

test('a vitrine só contém cinco arquivos, com referências locais sob o prefixo do repositório', () => {
  const files = readdirSync(dist).sort();
  assert.deepEqual(files, ['app.js', 'demo.html', 'index.html', 'landing.css', 'styles.css']);
  for (const file of ['index.html', 'demo.html']) {
    const html = read(file);
    assert.match(html, /connect-src 'none'; form-action 'none'/);
    const base = new URL(`https://example.invalid/PedeON-by-GATEON/${file}`);
    for (const [, url] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const target = new URL(url, base);
      assert.equal(target.origin, base.origin);
      assert.ok(target.pathname.startsWith('/PedeON-by-GATEON/'));
      assert.ok(files.includes(target.pathname.split('/').at(-1)), url);
      if (url.startsWith('#')) assert.ok(html.includes(`id="${url.slice(1)}"`), url);
    }
    assert.doesNotMatch(html, /painel\.html|on-control\.html|supabase/i);
  }
  assert.match(read('index.html'), /href="\.\/demo\.html"/);
  assert.match(read('demo.html'), /href="\.\/index\.html"/);
  assert.match(read('styles.css'), /^:root\{/);
  assert.ok(read('styles.css').endsWith(readFileSync(new URL('../scripts/public-demo.css', import.meta.url), 'utf8')));
  for (const file of ['styles.css', 'landing.css']) assert.doesNotMatch(read(file), /@import|url\s*\(/i);
});

test('a demo aceita um carrinho e cria uma comanda sem solicitar ou gravar dados pessoais', () => {
  const handlers = {};
  const app = { innerHTML: '', addEventListener: (kind, fn) => { handlers[kind] = fn; } };
  runInNewContext(read('app.js'), { document: { getElementById: () => app } });
  const id = app.innerHTML.match(/data-add="([^"]+)"/)[1];
  const click = (button) => handlers.click({ target: { closest: () => button } });
  click({ dataset: { add: id } });
  click({ dataset: {}, id: 'checkout' });
  assert.doesNotMatch(app.innerHTML, /name="(?:name|address|payment)"/);
  let prevented = false;
  handlers.submit({ target: { id: 'checkoutForm' }, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.match(app.innerHTML, /Pedido #1001 recebido!/);
  assert.doesNotMatch(read('app.js'), /localStorage|FormData|\bfetch\s*\(/);
});

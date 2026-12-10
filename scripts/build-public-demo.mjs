import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const source = (name) => readFile(new URL(`../${name}`, import.meta.url), 'utf8');

function replaceRequired(text, pattern, replacement) {
  if (!pattern.test(text)) throw new Error(`Revisar transformação da demonstração: ${pattern}`);
  return text.replace(pattern, replacement);
}

const csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">';
const stamp = (html) => replaceRequired(html, /<meta charset="utf-8">/, `<meta charset="utf-8">\n  ${csp}`);

let landing = replaceRequired(await source('landing.html'), /<a\b[^>]*href="\.\/painel\.html"[^>]*>[^<]*<\/a>\s*/g, '');
landing = replaceRequired(landing, /href="\.\/index\.html"/g, 'href="./demo.html"');
landing = replaceRequired(landing, /href="\.\/landing\.html"/, 'href="./index.html"');
landing = replaceRequired(landing, /Cadastre o restaurante, organize as categorias e publique os produtos do cardápio no ambiente de teste\./, 'Explore categorias e produtos fictícios no cardápio da demonstração.');
landing = replaceRequired(landing, /No painel conectado, o pedido é registrado com os preços consultados no banco, não com os valores da tela\./, 'Monte o carrinho e envie uma comanda fictícia para a cozinha de demonstração.');
landing = replaceRequired(landing, /A demonstração usa dados de exemplo neste navegador\.[^<]+/, 'Esta vitrine de portfólio é um protótipo independente. Use a demonstração com dados fictícios, sem conta, cobrança, entrega ou envio de informações.');

let demo = replaceRequired(await source('index.html'), /<a\b[^>]*href="\.\/painel\.html"[^>]*>[^<]*<\/a>/g, '');
demo = replaceRequired(demo, /href="\.\/landing\.html"/, 'href="./index.html"');
demo = replaceRequired(demo, /Você está na demonstração local\./, 'Simulação com dados fictícios. O progresso é descartado ao recarregar.');

let game = replaceRequired(await source('app.js'), /^const KEY=.*\r?\n/m, '');
game = replaceRequired(game, /^function load\(\)\{.*$/m, 'function load(){return defaultState()}');
game = replaceRequired(game, /^const save=.*$/m, 'const save=()=>{};');
game = replaceRequired(game, /Preencha os dados para simular seu pedido\.<\/p>.*?<div class="total">/, 'A simulação usa um nome e um endereço fictícios. Nenhuma cobrança será feita.</p><div class="total">');
game = replaceRequired(game, /const f=new FormData\(e.target\);.*?const items=/, "const customer='Cliente Demo',address='Endereço fictício';const items=");
game = replaceRequired(game, /String\(f.get\('payment'\)\)/, "'Pagamento simulado'");

const demoStyles = replaceRequired(await source('styles.css'), /^@import [^\r\n]+;\r?\n/m, '');

const output = process.argv[2];
if (!output) throw new Error('Informe um diretório novo para a vitrine.');
await mkdir(output);
const assets = {
  'index.html': stamp(landing),
  'demo.html': stamp(demo),
  'landing.css': await source('landing.css'),
  'styles.css': demoStyles + '\n' + await source('scripts/public-demo.css'),
  'app.js': game
};
await Promise.all(Object.entries(assets).map(([name, content]) => writeFile(join(output, name), content, { flag: 'wx' })));

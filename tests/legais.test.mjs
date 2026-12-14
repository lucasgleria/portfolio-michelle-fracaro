import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { html, tags, existe } from './pagina.mjs';

const ler = arq => readFileSync(new URL(`../${arq}`, import.meta.url), 'utf8');
const SUPORTE = 'suporte-portfolio-michelle-fracaro@googlegroups.com';

test('o rodapé leva aos termos, à privacidade e ao LinkedIn do desenvolvedor', () => {
  const rodape = html.match(/<div class="rodape-linhas">[\s\S]*?<\/div>/)[0];
  assert.deepEqual(tags('a', rodape).map(a => a.href), ['termos.html', 'privacidade.html', 'https://www.linkedin.com/in/lucasleria']);
  assert.match(html, /\.credito:hover[^{]*\{text-shadow:/);
});

for (const [arq, titulo] of [['termos.html', 'Termos de uso'], ['privacidade.html', 'Política de privacidade']]) {
  test(`${arq}: página própria no visual do site, com volta ao portfólio`, () => {
    assert.ok(existe(arq));
    const p = ler(arq);
    assert.match(p, /<html lang="pt-BR">/);
    assert.match(p, new RegExp(`<title>${titulo} — Michelle Fracaro</title>`));
    assert.match(p, new RegExp(`<h1>${titulo}</h1>`));
    assert.match(p, /Última atualização: 14 de dezembro de 2026/);
    assert.ok(tags('a', p).some(a => a.href === './'));
    assert.ok(p.includes('assets/img/favicon.ico'));
    assert.match(p, new RegExp(`href="mailto:${SUPORTE}"`));
    assert.doesNotMatch(p, /<script\b/);
    assert.doesNotMatch(p, /noindex/);
  });
}

test('privacidade descreve o site como ele é: sem coleta própria, com o controlador certo', () => {
  const p = ler('privacidade.html');
  assert.match(p, /controlador[^.]*<strong>Lucas Gomes Leria<\/strong>/);
  assert.match(p, /LGPD/);
  for (const s of ['Vercel', 'Google Fonts', 'cdnjs', 'youtube-nocookie.com']) assert.ok(p.includes(s), s);
  assert.doesNotMatch(p, /Google Analytics|movimentos do mouse|backups?|firewall/i);
  assert.match(p, /gov\.br\/anpd/);
});

test('termos: autoria da Michelle, proibição de uso em IA e foro em São Paulo', () => {
  const t = ler('termos.html');
  assert.match(t, /autoria de <strong>Michelle Fracaro<\/strong>/);
  assert.match(t, /inteligência artificial/);
  assert.match(t, /foro da Comarca de São Paulo – SP/);
  assert.doesNotMatch(t, /Guarulhos/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { html, secao, tags } from './pagina.mjs';

test('título e rodapé com o nome completo', () => {
  assert.match(html, /<title>Michelle Fracaro — Portfólio de moda<\/title>/);
  assert.match(html, /© 2026 Michelle Fracaro/);
  // crédito discreto do desenvolvedor, combinado com ela: só o nome vira link
  assert.match(html, /<span>Site por <a class="credito" href="https:\/\/www\.linkedin\.com\/in\/lucasleria"/);
});

test('Sobre usa o autorretrato e a formação real', () => {
  const s = secao('sobre');
  assert.deepEqual(tags('img', s).map(a => a.src), ['assets/img/autorretrato.webp']);
  assert.match(s, /Faculdade Santa Marcelina/);
  assert.doesNotMatch(s, /class="foto f-/);
});

test('Contato aponta para o Instagram real', () => {
  const s = secao('contato');
  assert.match(s, /href="https:\/\/www\.instagram\.com\/michelle_fracaro\/"/);
  assert.match(s, />@michelle_fracaro</);
  assert.match(s, />São Paulo</);
  // a foto é o mesmo retrato do ícone da aba, com a cidade logo abaixo
  assert.deepEqual(tags('img', s).map(i => i.src), ['assets/img/contato-michelle.webp']);
  assert.ok(s.indexOf('contato-michelle.webp') < s.indexOf('>São Paulo<'));
  assert.match(s, /href="mailto:moraisfracaro@gmail\.com\?subject=/);
});

test('Contato são quatro botões que abrem a conversa, sem formulário', () => {
  const s = secao('contato');
  assert.doesNotMatch(html, /<form\b|<input\b|<textarea\b/);
  const [wa, mail, insta, linkedin, ...resto] = tags('a', s).map(a => a.href.replaceAll('&amp;', '&'));
  assert.equal(resto.length, 0);
  assert.equal(new URL(wa).searchParams.get('text'), 'Olá, Michelle! Vi seu portfólio e gostaria de conversar com você.');
  const m = new URL(mail);
  assert.equal(m.searchParams.get('subject'), 'Contato pelo portfólio');
  assert.match(m.searchParams.get('body'), /^Olá, Michelle!\n\nVi seu portfólio/);
  assert.equal(insta, 'https://www.instagram.com/michelle_fracaro/');
  assert.equal(linkedin, 'https://www.linkedin.com/in/michelle-de-morais-fracaro-115aab20b/');
});

test('sem balé: ela é apresentada como designer de moda', () => {
  assert.doesNotMatch(html, /bailarin|balé|dança/i);
  assert.doesNotMatch(html, /Estilismo,|curso de Estilismo/);
  assert.match(secao('sobre'), /<p>Sou designer de moda,/);
  assert.match(secao('sobre'), /Clo3D/);
  assert.match(secao('sobre'), /Criação Têxtil, para o 2º semestre da Santa Marcelina, 2025/);
});

test('o manequim avisa que dissolve ao clicar e responde ao teclado', () => {
  const [c] = tags('canvas', html.match(/<div class="palco3d">[\s\S]*?<\/div>/)[0]);
  assert.equal(c.id, 'manequim');
  assert.equal(c.tabindex, '0');
  assert.equal(c.role, 'button');
  assert.match(c['aria-label'], /dissolver/);
  assert.match(html, /<p class="dica">Arraste para girar · clique para dissolver<\/p>/);
});

test('rodapé é uma gaveta entreaberta com o nome bordado no forro', () => {
  const rodape = html.match(/<footer[^>]*>([\s\S]*?)<\/footer>/)[1];
  const gaveta = rodape.match(/<div class="gaveta" aria-hidden="true">([\s\S]*?)<div class="rodape-linhas">/);
  assert.ok(gaveta, 'gaveta decorativa antes dos textos do rodapé');
  for (const p of ['fundo', 'parede tras', 'parede esq', 'parede dir']) assert.match(gaveta[1], new RegExp(`class="${p}"`));
  const bordado = gaveta[1].match(/<svg class="bordado"[\s\S]*?<\/svg>/);
  assert.ok(bordado, 'nome bordado em SVG');
  assert.ok([...bordado[0].matchAll(/>Michelle Fracaro<\/text>/g)].length >= 3, 'relevo e pesponto em camadas');
  assert.match(bordado[0], /class="nome pesponto"/);
  assert.doesNotMatch(rodape, /data-molde=/);
  assert.match(rodape, /© 2026 Michelle Fracaro/);
});

test('Também faço é uma trena e Programas são uma cartela de cores com o nível do currículo', () => {
  const s = secao('sobre');
  const fita = s.match(/<ol class="fita"[^>]*>([\s\S]*?)<\/ol>/)[1];
  assert.deepEqual([...fita.matchAll(/<\/span>(.*?)<\/li>/g)].map(m => m[1]),
    ['Costura', 'Modelagem', 'Fotografia', 'Styling', 'Fichas técnicas', 'Planejamento de coleção']);
  const cartela = s.match(/<ul class="cartela"[^>]*>([\s\S]*?)<\/ul>/)[1];
  assert.deepEqual([...cartela.matchAll(/data-nivel="(\d)"[\s\S]*?<strong>(.*?)<\/strong>/g)].map(m => `${m[2]}:${m[1]}`),
    ['Photoshop:3', 'Illustrator:3', 'Clo3D:2', 'Procreate:2', 'InDesign:1']);
  assert.match(s, /<div class="trena">\s*<button type="button" class="estojo" aria-label="[^"]+"><\/button>/);
  assert.doesNotMatch(s, /<dt>(Também faço|Programas)<\/dt>/);
});

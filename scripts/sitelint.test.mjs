// Each rule in sitelint.mjs, shown to fire: break a copy of the built site one way, expect that complaint and no other.
// Needs a build first (npm run build).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lint } from './sitelint.mjs';

const known = new Set(readFileSync('scripts/dead-selectors.txt', 'utf8').split('\n'));
const POST = 'vet-bench/index.html', CSS = 'css/brand-post.css';
const add = (rule) => (s) => s + rule;
const BREAKS = [
  ['a line added under the title kills the rule below it', CSS, add('.prose h1 + blockquote { margin: 0 }'), /matches nothing/],
  ['bold', CSS, add('.prose h2 { font-weight: 600 }'), /one weight/],
  ['bold in the shorthand', CSS, add('.prose h2 { font: 700 20px / 28px var(--sans) }'), /one weight/],
  ['an underlined link', CSS, add('.prose a { text-decoration: underline }'), /not underlined/],
  ['a new colour', CSS, add('.prose h2 { color: #00ff00 }'), /new colour/],
  ['a new type size', CSS, add('.prose h2 { font-size: 23px }'), /new type size/],
  ['new keyframes', CSS, add('@keyframes rise { to { opacity: 1 } }'), /new @keyframes/],
  ['a scroll timeline', CSS, add('.prose h2 { animation-timeline: view() }'), /moves on scroll/],
  ['a moving layout', CSS, add('.prose h2 { transition: height .2s }'), /transitions move only/],
  ['a scroll observer', 'js/case.js', add('new IntersectionObserver(() => {});'), /IntersectionObserver/],
  ['a missing page', POST, (s) => s.replace('</main>', '<a href="/nope/">x</a></main>'), /missing page/],
  ['a missing anchor', POST, (s) => s.replace('</main>', '<a href="#nope">x</a></main>'), /missing anchor/],
  ['a second h1', POST, (s) => s.replace('</main>', '<h1>x</h1></main>'), /2 h1/],
  ['a hidden element that shows', 'errors/index.html', (s) => s.replace('class="tally"', 'class="tally" hidden'), /hidden element/],
  ['an image without alt', POST, (s) => s.replace('</main>', '<img src="/x.png"></main>'), /without alt/],
];

test('the built site is clean', () => assert.deepEqual(lint('dist', known).bad, []));
for (const [name, file, edit, want] of BREAKS) test(name, () => {
  const dir = mkdtempSync(join(tmpdir(), 'sitelint-'));
  try {
    cpSync('dist', dir, { recursive: true, filter: (f) => !/\.(png|jpg|webp|woff2)$/.test(f) });
    const f = join(dir, file), before = readFileSync(f, 'utf8'), after = edit(before);
    assert.notEqual(after, before);
    writeFileSync(f, after);
    const { bad } = lint(dir, known);
    assert.ok(bad.length && bad.every((b) => want.test(b)), bad.join('\n') || 'nothing was caught');
  } finally { rmSync(dir, { recursive: true }); }
});

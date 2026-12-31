// Checks over the built pages for mistakes that nothing else catches (each nearly shipped, or did, by 2026-12-22).
// 1. Every page has the reading time under its title and the bar that fills on scroll (Base.astro, read), unless it is
//    named below with the reason. A new page fails until it has them or is named, and a named page fails once it is long.
// 2. The vet-bench summary is a box: the page marks it and the stylesheet draws it.
// 3. Every eval says when it ran and when it was published, every case says when it was published, and each of them is in
//    the feed with a date.
// 4. No page prints an interval of no width, such as [0.000, 0.000]: it means every cluster scored the same, not that the
//    score is known exactly (corrected 2026-12-31).
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const NO_COUNTER = {
  'index.html': 'the landing, a menu',
  '404.html': 'not a page to read',
  'about/index.html': 'a short profile',
  'case/index.html': 'a list of links',
  'evals/index.html': 'a list of links',
};
const LONG = 460; // words: two minutes at 230 a minute
const bad = [];
const pages = readdirSync('dist', { recursive: true }).map((f) => join('dist', f)).filter((f) => f.endsWith('.html'));
const names = new Set(pages.map((f) => relative('dist', f)));
for (const n of Object.keys(NO_COUNTER)) if (!names.has(n)) bad.push(`${n}: named in NO_COUNTER but not built`);
for (const f of pages) {
  const name = relative('dist', f), html = readFileSync(f, 'utf8');
  const flat = html.match(/\[(-?\d*\.\d+), \1\]|\binterval (-?\d*\.\d+) to \2(?!\d)/);
  if (flat) bad.push(`${name}: "${flat[0]}" is an interval of no width; say it is not estimable`);
  const parts = {
    'reading time under the title': /<\/h1>\s*<p class="readtime">\d+ min read<\/p>/,
    'scroll bar': /<div class="readbar"/,
    'scroll bar script': /src="\/js\/read-progress\.js"/,
    'read.css': /href="\/css\/read\.css"/,
  };
  const missing = Object.keys(parts).filter((k) => !parts[k].test(html));
  if (!(name in NO_COUNTER)) {
    if (missing.length) bad.push(`${name}: no ${missing.join(', no ')} (add read to its Base, or name it in NO_COUNTER)`);
    continue;
  }
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  const words = main.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  if (words >= LONG) bad.push(`${name}: ${words} words is long enough to need the counter`);
}

const post = readFileSync('dist/vet-bench/index.html', 'utf8');
const css = readFileSync('dist/css/brand-post.css', 'utf8');
const box = css.match(/\.postpage \.prose > \.summary \{([^}]*)\}/)?.[1] ?? '';
if ((post.match(/<blockquote class="summary">\s*<p>(?:<strong>)?Summary\b/g) ?? []).length !== 1) bad.push('vet-bench: the summary is not marked class="summary"');
if (!/<article class="prose">[\s\S]*?<blockquote class="summary">/.test(post) || !/<main[^>]*class="postpage"/.test(post)) bad.push('vet-bench: the summary is outside .postpage .prose');
if (!post.includes('href="/css/brand-post.css"')) bad.push('vet-bench: brand-post.css is not loaded');
if (!/background:/.test(box) || !/border:/.test(box) || !/padding:/.test(box)) bad.push('brand-post.css: the summary box has no fill, edge or padding');

const DAY = '\\d{4}-\\d{2}-\\d{2}';
const feed = new Map([...readFileSync('dist/rss.xml', 'utf8').matchAll(/<item>([\s\S]*?)<\/item>/g)]
  .map(([, x]) => [x.match(/<link>https:\/\/[^/]+\/(.*?)<\/link>/)?.[1], x]));
for (const name of names) {
  const isEval = /^evals\/.+\/index\.html$/.test(name) || name === 'vet-bench/index.html';
  if (!isEval && !/^case\/.+\/index\.html$/.test(name)) continue;
  const words = readFileSync(join('dist', name), 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  if (isEval && !new RegExp(`\\bran ${DAY}`).test(words)) bad.push(`${name}: does not say when it ran`);
  if (!new RegExp(`\\bpublished ${DAY}`).test(words)) bad.push(`${name}: does not say when it was published`);
  const item = feed.get(name.replace('index.html', ''));
  if (!item) bad.push(`${name}: not in the feed`);
  else if (!/<pubDate>[^<]+<\/pubDate>/.test(item)) bad.push(`${name}: in the feed without a date`);
}

if (bad.length) {
  console.error('pagecheck failed:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('pagecheck: clean');

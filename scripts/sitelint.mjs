// The site's design rules as checks, over the built pages in dist/. The build fails when:
//   a style rule matches nothing on any page that loads it (a positional selector such as "h1 + p" goes dead without a
//     word when a line is added above it). Rules already dead, or that only a script brings to life, are listed in
//     scripts/dead-selectors.txt; a new one needs a match in the pages or a line there.
//   a font weight is not 400 (each face ships in one weight), a link is underlined, or a colour or type size is new.
//   something would move in on scroll: a new @keyframes, a scroll timeline, an observer outside OBSERVERS, or a
//     transition of anything but opacity, transform and colour.
//   a rule gives display to an element that is marked hidden, which would show it.
//   an internal link or #anchor leads nowhere, or a page lacks its one h1, its title, its description or an image's alt.
// "node scripts/sitelint.mjs --baseline" rewrites the list; read its diff before committing it.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseDocument } from 'htmlparser2';
import { selectAll, selectOne } from 'css-select';
import * as css from 'css-tree';

const LIST = 'scripts/dead-selectors.txt';
const COLOURS = new Set(['#0f0e0b', '#e6e1cf', '#8d8a78', '#a39e8c', '#fffff8', '#8b2e1f', '#d98a3d', '#1f1d17', '#bdbdba', '#d9d9d6', '#ebebe8', '#dcdcd9']);
const KEYFRAMES = new Set(['click', 'stamp', 'fade', 'grow', 'drift']);
const MOVES = new Set(['none', 'opacity', 'transform', 'color', 'background-color']);
const UNDERLINED = new Set(['brand-ledger .closed .kind a']);
const OBSERVERS = new Set(['js/story.js', 'js/word-rain.js']);
const SIZES = new Set([9, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 28, 30, 34, 36, 40]);
// States a visitor or the browser makes; the rest of the selector must still match.
const STATE = /::[\w-]+(\([^)]*\))?|:(hover|focus-visible|focus-within|focus|active|visited|target|before|after)\b/g;

export function lint(dist, known = new Set()) {
  const bad = [], dead = [], files = [];
  (function walk(d) { for (const e of readdirSync(d)) { const f = join(d, e); if (statSync(f).isDirectory()) walk(f); else files.push(relative(dist, f)); } })(dist);
  const read = (f) => readFileSync(join(dist, f), 'utf8');
  const docs = new Map(files.filter((f) => f.endsWith('.html')).map((f) => [f, parseDocument(read(f)).children]));
  const ids = new Map([...docs].map(([f, d]) => [f, new Set(selectAll('[id]', d).map((e) => e.attribs.id))]));

  const sheets = new Map();
  for (const [f, d] of docs) {
    for (const l of selectAll('link[rel=stylesheet]', d)) sheets.set(l.attribs.href, [...(sheets.get(l.attribs.href) ?? []), d]);
    if (selectAll('h1', d).length !== 1) bad.push(`${f}: ${selectAll('h1', d).length} h1 elements, expected one`);
    if (f !== '404.html') for (const s of ['title', 'meta[name=description][content]']) if (!selectOne(s, d)) bad.push(`${f}: no ${s}`);
    for (const i of selectAll('img:not([alt])', d)) bad.push(`${f}: image without alt: ${i.attribs.src}`);
    for (const a of selectAll('a[href]', d)) {
      const href = a.attribs.href;
      if (!/^[/#]/.test(href) || href.startsWith('//')) continue;
      const [path, hash] = href.split('#');
      const to = !path ? f : path.endsWith('/') ? path.slice(1) + 'index.html' : path.slice(1);
      if (!existsSync(join(dist, to))) bad.push(`${f}: link to a missing page: ${href}`);
      else if (hash && ids.has(to) && !ids.get(to).has(decodeURIComponent(hash))) bad.push(`${f}: link to a missing anchor: ${href}`);
    }
  }

  for (const f of files.filter((x) => /^css\/[^/]+\.css$/.test(x))) {
    const name = f.slice(4, -4), pages = sheets.get('/' + f) ?? [];
    css.walk(css.parse(read(f)), function (node) {
      if (node.type === 'Atrule' && node.name === 'keyframes' && !KEYFRAMES.has(css.generate(node.prelude))) bad.push(`${f}: new @keyframes ${css.generate(node.prelude)}`);
      if (node.type === 'Rule' && this.atrule?.name !== 'keyframes' && pages.length) {
        for (const s of node.prelude.children) {
          const sel = css.generate(s), line = `${name} ${sel}`;
          if (!pages.some((d) => selectOne(sel.replace(STATE, '') || '*', d))) { dead.push(line); if (!known.has(line)) bad.push(`${f}: "${sel}" matches nothing on the pages that load it`); }
        }
      }
      if (node.type !== 'Declaration') return;
      if (node.property === 'display' && this.rule && css.generate(node.value) !== 'none') for (const s of this.rule.prelude.children) {
        const sel = css.generate(s);
        if (!sel.includes('[hidden]') && pages.some((d) => selectAll(sel.replace(STATE, '') || '*', d).some((e) => 'hidden' in e.attribs))) bad.push(`${f}: "${sel}" sets display on a hidden element, so it shows`);
      }
      const p = node.property, v = css.generate(node.value), at = `${f}: ${p}: ${v}`;
      if (p.startsWith('animation-timeline') || p === 'animation-range') bad.push(`${at} (nothing moves on scroll)`);
      if (p === 'font-weight' && !/^(400|normal|inherit)$/.test(v)) bad.push(`${at} (each face has one weight, 400)`);
      if (p === 'font' && /\b([1-35-9]00|bold|bolder)\b/.test(v)) bad.push(`${at} (each face has one weight, 400)`);
      if (p.startsWith('text-decoration') && /underline/.test(v) && !(this.rule && [...this.rule.prelude.children].every((s) => UNDERLINED.has(`${name} ${css.generate(s)}`)))) bad.push(`${at} (links are not underlined)`);
      if (p === 'transition' || p === 'transition-property') for (const part of v.replace(/\([^()]*\)/g, '').split(',')) { const what = part.trim().split(/\s/)[0].replace('!important', ''); if (!MOVES.has(what)) bad.push(`${at} (transitions move only opacity, transform and colour)`); }
      if (p === 'font' || p === 'font-size') for (const [, n] of (p === 'font' ? v.split('/')[0] : v).matchAll(/([\d.]+)px/g)) if (!SIZES.has(+n)) bad.push(`${at} (a new type size)`);
      for (const [c] of v.matchAll(/#[0-9a-f]{3,8}\b/gi)) if (!COLOURS.has(c.toLowerCase())) bad.push(`${at} (a new colour)`);
      if (/\b(rgba?|hsla?|oklch|oklab)\(/.test(v)) bad.push(`${at} (a new colour)`);
    });
  }
  for (const f of files.filter((x) => /^js\/[^/]+\.js$/.test(x))) if (!OBSERVERS.has(f) && read(f).includes('IntersectionObserver')) bad.push(`${f}: a new IntersectionObserver (nothing appears on scroll)`);
  return { bad: [...new Set(bad)], dead: [...new Set(dead)].sort() };
}

if (process.argv[1]?.endsWith('sitelint.mjs')) {
  const known = new Set(existsSync(LIST) ? readFileSync(LIST, 'utf8').split('\n') : []);
  const { bad, dead } = lint('dist', known);
  if (process.argv.includes('--baseline')) { writeFileSync(LIST, dead.join('\n') + '\n'); console.log(`sitelint: ${dead.length} dead selectors listed`); }
  else if (bad.length) { console.error('sitelint failed:\n  ' + bad.join('\n  ')); process.exit(1); }
  else console.log('sitelint: clean');
}

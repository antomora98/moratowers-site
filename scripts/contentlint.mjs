// Public house-style lint over the rendered pages. It holds nothing private:
// it only checks these rules, and any hit fails the build.
//   no em dash (U+2014) or en dash (U+2013), no dollar sign directly before a digit,
//   and in the pages and the feed, no stock phrase from the list below.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const RULES = [
  ['em dash', new RegExp(String.fromCharCode(0x2014))],
  ['en dash', new RegExp(String.fromCharCode(0x2013))],
  ['dollar sign before a digit', /\$[0-9]/],
];
const STOCK = /\b(delv(e|es|ing)|tapestry|testament|pivotal|seamless(ly)?|robust(ly)?|elevate[sd]?|unlock(s|ed|ing)?|navigat(e|es|ing)|journey|passion(ate)?|leverag(e|es|ed|ing)|cutting-edge|game-changer|novel|in order to|important to note|coming soon|it(?:'|&#39;|\u2019)s not just|it is not just)\b/i;
const EXT = new Set(['.html', '.xml', '.txt', '.json', '.svg']);
const bad = [];
(function walk(dir) {
  if (!existsSync(dir)) return;
  for (const e of readdirSync(dir)) {
    const f = join(dir, e);
    if (statSync(f).isDirectory()) walk(f);
    else if (EXT.has(extname(f))) {
      const text = readFileSync(f, 'utf8');
      for (const [name, re] of RULES) if (re.test(text)) bad.push(`${name}: ${f}`);
      if (/\.(html|xml)$/.test(f)) {
        const words = text.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ');
        const hit = words.match(STOCK);
        if (hit) bad.push(`stock phrase "${hit[0]}": ${f}`);
      }
    }
  }
})('dist');
if (bad.length) {
  console.error('contentlint failed:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('contentlint: clean');

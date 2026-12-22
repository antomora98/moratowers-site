import rss from '@astrojs/rss';
import { getCases, getEvals } from '../lib/site';
import { pages } from '../lib/pages';
import { getHeadings } from '../posts/vet-bench.md';

// Every dated page, newest first. scripts/pagecheck.mjs fails the build when an item has no date.
export async function GET(context) {
  const cases = await getCases();
  const evals = await getEvals();
  const post = getHeadings().find((h) => h.depth === 1);
  if (!post) throw new Error('feed: the vet-bench write-up has no title');
  const items = [
    { title: post.text, description: 'The full write-up of the pilot benchmark.', link: '/vet-bench/', date: pages.vet_bench.published.date },
    ...evals.map((e) => ({ title: e.entry.data.title, description: e.question, link: `/evals/${e.entry.id}/`, date: e.entry.data.published })),
    ...cases.map((c) => ({ title: c.data.title, description: c.data.list_meta.charAt(0).toUpperCase() + c.data.list_meta.slice(1), link: `/case/${c.id}/`, date: c.data.published })),
  ];
  return rss({
    title: 'moratowers',
    description: pages.meta.landing.description,
    site: context.site,
    items: items
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(({ date, ...item }) => ({ ...item, pubDate: new Date(`${date}T00:00:00Z`) })),
  });
}

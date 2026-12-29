/*
 * Renders "What's new in CNDWN" from tools/whats-new-data.mjs: one page per
 * language with every version, its date and its article, an Atom feed and the
 * matching section of llms.txt.
 */
import { NEWS_PATH, RELEASES, OLDER, NEWS_UI } from './whats-new-data.mjs';
import { page, breadcrumb, faqLd, faqHtml, badge, esc } from './countdown-pages.mjs';

const LANGS = Object.keys(NEWS_PATH);
const ICON = '<img class="icon" src="/cndwn/img/app-icon.png" width="104" height="104" alt="CNDWN app icon">';

/** The newest version that is actually in the App Store. */
export const CURRENT = RELEASES.filter(r => r.released).sort((a, b) => b.released.localeCompare(a.released))[0];

const landing = lang => `/cndwn/${lang === 'en' ? '' : lang + '/'}`;
const anchor = r => `v${r.slug}`;
const articlePath = (r, lang) => `${NEWS_PATH[lang]}#${anchor(r)}`;
const fill = (s, vars) => s.replace(/\{(\w)\}/g, (m, k) => vars[k] ?? m);
function date(lang, iso) {
  const s = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(iso + 'T00:00:00Z'));
  return lang === 'fr' ? s.replace(/^1 /, '1er ') : s;
}
const time = (lang, iso) => `<time datetime="${iso}">${date(lang, iso)}</time>`;
const vars = (r, lang) => ({ v: r.version, c: CURRENT.version, d: date(lang, r.released || CURRENT.released) });

function row(r, lang, heading) {
  const t = r.text[lang];
  return `<a href="${articlePath(r, lang)}">
        <span class="v">${r.version}</span>
        <div>
          <${heading}>${esc(t.h1.replace(/^CNDWN [\d.]+\s?[:：]\s?/, '').replace(/^\p{Ll}/u, c => c.toUpperCase()))}</${heading}>
          <p>${esc(t.short)}</p>
          <span class="when">${r.released ? time(lang, r.released) : esc(NEWS_UI[lang].soon)}</span>
        </div>
      </a>`;
}

/** Rows for the newest versions, for the landing page. */
export function latestNews(lang, count) {
  return RELEASES.slice(0, count).map(r => row(r, lang, 'h3')).join('\n      ');
}

const feedLink = lang => `<link rel="alternate" type="application/atom+xml" title="${esc(NEWS_UI[lang].h1)}" href="${NEWS_PATH[lang]}feed.xml">\n`;
const band = lang => `<section class="app-band">
    ${ICON}
    <div>
      <h2>${esc(NEWS_UI[lang].get)}</h2>
      <p>${esc(NEWS_UI[lang].getP)}</p>
      ${badge(lang)}
    </div>
  </section>`;

function article(r, lang) {
  const t = r.text[lang], u = NEWS_UI[lang];
  const status = r.released ? fill(esc(u.since), { d: time(lang, r.released) }) : esc(fill(u.soonNote, vars(r, lang)));
  return `<article id="${anchor(r)}">
  <header class="release-head" style="--field:${r.field[0]};--field-ink:${r.field[1]}">
    <div class="wrap">
      <div class="v" aria-hidden="true">${r.version}</div>
      <h2>${esc(t.h1)}</h2>
      <p>${esc(t.lead)}</p>
      <p class="since">${status}</p>
    </div>
  </header>
  <div class="wrap release-notes">
${t.sections.map(([h, p]) => `    <section>
      <h3>${esc(h)}</h3>
      <p>${esc(p)}</p>
    </section>`).join('\n')}
  </div>
</article>`;
}

function newsPage(ctx, lang) {
  const u = NEWS_UI[lang], canonical = NEWS_PATH[lang], url = ctx.SITE + canonical;
  const upcoming = RELEASES.filter(r => !r.released);
  const modified = RELEASES.map(r => r.updated).sort().at(-1);
  const qa = [
    ...upcoming.map(r => [fill(u.outQ, vars(r, lang)), fill(u.outNo, vars(r, lang))]),
    ...RELEASES.flatMap(r => r.text[lang].faq),
  ];
  const body = `<header class="page-head">
  <div class="wrap">
    <div class="crumbs"><a href="${landing(lang)}">CNDWN</a> › ${esc(u.name)}</div>
    <h1>${esc(u.h1)}</h1>
    <p class="lead">${esc(u.lead)} ${fill(esc(u.current), { v: CURRENT.version, d: time(lang, CURRENT.released) })}${upcoming.map(r => ' ' + esc(fill(u.next, { v: r.version }))).join('')}</p>
    <p class="jump">${RELEASES.map(r => `<a href="#${anchor(r)}">${r.version}</a>`).join(' ')}</p>
  </div>
</header>
${RELEASES.map(r => article(r, lang)).join('\n')}
<main>
  <section class="card">
    <h2>${esc(u.older)}</h2>
    <dl class="about-grid">
${OLDER.map(([v, d, text]) => `      <div><dt>${v} · ${time(lang, d)}</dt><dd>${esc(text[lang])}</dd></div>`).join('\n')}
    </dl>
  </section>
  <section class="card">
    <h2>${esc(u.faqH)}</h2>
    ${faqHtml(qa)}
  </section>
  ${band(lang)}
</main>`;
  const blog = {
    '@context': 'https://schema.org', '@type': 'Blog', '@id': url + '#blog', name: u.h1, url, inLanguage: lang,
    publisher: { '@id': ctx.SITE + '/#organization' }, about: { '@id': ctx.SITE + '/cndwn/#app' },
    blogPost: RELEASES.map(r => {
      const t = r.text[lang];
      return {
        '@type': 'BlogPosting', '@id': `${url}#${anchor(r)}`, url: `${url}#${anchor(r)}`, headline: t.h1, description: t.desc,
        datePublished: r.published, dateModified: r.updated, author: { '@id': ctx.SITE + '/#founder' }, image: ctx.SITE + '/cndwn/og-image.png',
        mentions: {
          '@type': 'SoftwareApplication', name: `CNDWN ${r.version}`, softwareVersion: r.version, applicationCategory: 'LifestyleApplication',
          operatingSystem: 'iOS 18.0 or later', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          ...(r.released ? { datePublished: r.released } : { creativeWorkStatus: 'Coming soon' }),
        },
      };
    }),
  };
  const html = page(ctx, {
    lang, title: u.title, desc: u.desc, canonical, alternates: { ...NEWS_PATH }, type: 'news', head: feedLink(lang), modified,
    jsonLd: [breadcrumb(ctx, [['CNDWN', landing(lang)], [u.name, canonical]]), blog, faqLd(qa)], body,
  });
  return { path: canonical, html, alternates: { ...NEWS_PATH }, type: 'news', modified, priority: lang === 'en' ? 0.8 : 0.7 };
}

function feed(ctx, lang) {
  const u = NEWS_UI[lang], self = ctx.SITE + NEWS_PATH[lang];
  const entries = RELEASES.map(r => {
    const t = r.text[lang], url = ctx.SITE + articlePath(r, lang);
    const status = r.released ? fill(u.since, vars(r, lang)) : fill(u.soonNote, vars(r, lang));
    const content = `<p>${esc(t.lead)}</p><p>${esc(status)}</p>` + t.sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('');
    return `  <entry>
    <id>${url}</id>
    <title>${esc(t.h1)}</title>
    <link href="${url}"/>
    <published>${r.published}T00:00:00Z</published>
    <updated>${r.updated}T00:00:00Z</updated>
    <summary>${esc(t.desc)}</summary>
    <content type="html">${esc(content)}</content>
  </entry>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">
  <id>${self}</id>
  <title>${esc(u.h1)}</title>
  <link href="${self}"/>
  <link rel="self" type="application/atom+xml" href="${self}feed.xml"/>
  <updated>${RELEASES.map(r => r.updated).sort().at(-1)}T00:00:00Z</updated>
  <author><name>Konstantin Schillhahn</name></author>
${entries.join('\n')}
</feed>
`;
}

function llmsSection(ctx) {
  const upcoming = RELEASES.filter(r => !r.released).map(r => ` Version ${r.version} is coming soon and is not in the App Store yet.`).join('');
  return `## What's new in CNDWN

Current version: ${CURRENT.version}, in the App Store since ${CURRENT.released}.${upcoming} Dates are App Store release dates.

${RELEASES.map(r => `- **${r.version}** (${r.released || 'coming soon, not released yet'}): ${r.text.en.sections.map(([h]) => h).join('; ')}. Article: ${ctx.SITE}${articlePath(r, 'en')}`).join('\n')}
${OLDER.map(([v, d, t]) => `- **${v}** (${d}): ${t.en}`).join('\n')}

- All updates with dates: ${LANGS.map(l => `${ctx.SITE}${NEWS_PATH[l]}`).join(' · ')}
- Atom feed: ${ctx.SITE}${NEWS_PATH.en}feed.xml
`;
}

export function buildNews(ctx) {
  for (const r of RELEASES) for (const l of LANGS) if (!r.text[l]) throw new Error(`whats-new ${r.version}: no text for ${l}`);
  const pages = LANGS.map(l => newsPage(ctx, l));
  const files = [
    ...pages.map(p => ({ file: p.path.slice(1) + 'index.html', content: p.html })),
    ...LANGS.map(l => ({ file: `${NEWS_PATH[l].slice(1)}feed.xml`, content: feed(ctx, l) })),
  ];
  return { pages, files, llms: llmsSection(ctx) };
}

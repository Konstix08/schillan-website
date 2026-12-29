/*
 * Renders "What's new in CNDWN" from tools/whats-new-data.mjs: the overview
 * with every version and its date, one article per recent version, an Atom feed
 * per language and the matching section of llms.txt.
 */
import { NEWS_PATH, RELEASES, OLDER, NEWS_UI } from './whats-new-data.mjs';
import { page, breadcrumb, faqLd, faqHtml, badge, esc } from './countdown-pages.mjs';

const LANGS = Object.keys(NEWS_PATH);
const ICON = '<img class="icon" src="/cndwn/img/app-icon.png" width="104" height="104" alt="CNDWN app icon">';

/** The newest version that is actually in the App Store. */
export const CURRENT = RELEASES.filter(r => r.released).sort((a, b) => b.released.localeCompare(a.released))[0];

const landing = lang => `/cndwn/${lang === 'en' ? '' : lang + '/'}`;
const articlePath = (r, lang) => `${NEWS_PATH[lang]}${r.slug}/`;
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

function articlePage(ctx, r, lang) {
  const t = r.text[lang], u = NEWS_UI[lang], canonical = articlePath(r, lang), url = ctx.SITE + canonical;
  const alternates = Object.fromEntries(LANGS.map(l => [l, articlePath(r, l)]));
  const qa = [...t.faq, [fill(u.outQ, vars(r, lang)), fill(r.released ? u.outYes : u.outNo, vars(r, lang))]];
  const status = r.released ? fill(esc(u.since), { d: time(lang, r.released) }) : esc(fill(u.soonNote, vars(r, lang)));
  const body = `<header class="page-head release-head">
  <div class="wrap">
    <div class="crumbs"><a href="${landing(lang)}">CNDWN</a> › <a href="${NEWS_PATH[lang]}">${esc(u.name)}</a> › ${r.version}</div>
    <div class="v" aria-hidden="true">${r.version}</div>
    <h1>${esc(t.h1)}</h1>
    <p class="lead">${esc(t.lead)}</p>
    <p class="since">${status}</p>
  </div>
</header>
<main>
  <article>
${t.sections.map(([h, p]) => `    <section class="card">
      <h2>${esc(h)}</h2>
      <p>${esc(p)}</p>
    </section>`).join('\n')}
    <section class="card">
      <h2>${esc(u.faqH)}</h2>
      ${faqHtml(qa)}
      <p class="source" style="margin-top:22px">${fill(esc(u.written), { d: time(lang, r.published) })}</p>
    </section>
  </article>
  ${band(lang)}
  <section class="card">
    <h2>${esc(u.other)}</h2>
    <div class="releases">
      ${RELEASES.filter(o => o !== r).map(o => row(o, lang, 'h3')).join('\n      ')}
    </div>
  </section>
</main>`;
  const article = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': url + '#article', headline: t.h1, description: t.desc,
    inLanguage: lang, url, mainEntityOfPage: { '@id': url + '#webpage' }, image: ctx.SITE + '/cndwn/og-image.png',
    datePublished: r.published, dateModified: r.updated,
    author: { '@id': ctx.SITE + '/#founder' }, publisher: { '@id': ctx.SITE + '/#organization' },
    articleSection: t.sections.map(([h]) => h),
    articleBody: [t.lead, ...t.sections.map(([h, p]) => `${h}: ${p}`)].join('\n\n'),
    about: { '@id': ctx.SITE + '/cndwn/#app' },
    mentions: {
      '@type': 'SoftwareApplication', name: `CNDWN ${r.version}`, softwareVersion: r.version, applicationCategory: 'LifestyleApplication',
      operatingSystem: 'iOS 18.0 or later', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      ...(r.released ? { datePublished: r.released } : { creativeWorkStatus: 'Coming soon' }),
    },
  };
  const html = page(ctx, {
    lang, title: t.h1, desc: t.desc, canonical, alternates, type: 'newsArticle', field: r.field, ogType: 'article', modified: r.updated,
    head: `<meta property="article:published_time" content="${r.published}">\n<meta property="article:modified_time" content="${r.updated}">\n${feedLink(lang)}`,
    jsonLd: [article, breadcrumb(ctx, [['CNDWN', landing(lang)], [u.name, NEWS_PATH[lang]], [`CNDWN ${r.version}`, canonical]]), faqLd(qa)],
    body,
  });
  return { path: canonical, html, alternates, type: 'newsArticle', modified: r.updated, priority: lang === 'en' ? 0.7 : 0.6 };
}

function overviewPage(ctx, lang) {
  const u = NEWS_UI[lang], canonical = NEWS_PATH[lang];
  const upcoming = RELEASES.filter(r => !r.released);
  const body = `<header class="page-head">
  <div class="wrap">
    <div class="crumbs"><a href="${landing(lang)}">CNDWN</a> › ${esc(u.name)}</div>
    <h1>${esc(u.h1)}</h1>
    <p class="lead">${esc(u.lead)} ${fill(esc(u.current), { v: CURRENT.version, d: time(lang, CURRENT.released) })}${upcoming.map(r => ' ' + esc(fill(u.next, { v: r.version }))).join('')}</p>
  </div>
</header>
<main>
  <div class="releases">
      ${RELEASES.map(r => row(r, lang, 'h2')).join('\n      ')}
  </div>
  <section class="card">
    <h2>${esc(u.older)}</h2>
    <dl class="about-grid">
${OLDER.map(([v, d, text]) => `      <div><dt>${v} · ${time(lang, d)}</dt><dd>${esc(text[lang])}</dd></div>`).join('\n')}
    </dl>
  </section>
  ${band(lang)}
</main>`;
  const list = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: u.h1,
    itemListElement: RELEASES.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.text[lang].h1, url: ctx.SITE + articlePath(r, lang) })),
  };
  const html = page(ctx, {
    lang, title: u.title, desc: u.desc, canonical, alternates: { ...NEWS_PATH }, type: 'news', head: feedLink(lang),
    jsonLd: [breadcrumb(ctx, [['CNDWN', landing(lang)], [u.name, canonical]]), list], body,
  });
  return { path: canonical, html, alternates: { ...NEWS_PATH }, type: 'news', priority: lang === 'en' ? 0.8 : 0.7 };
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
  const pages = LANGS.flatMap(l => [overviewPage(ctx, l), ...RELEASES.map(r => articlePage(ctx, r, l))]);
  const files = [
    ...pages.map(p => ({ file: p.path.slice(1) + 'index.html', content: p.html })),
    ...LANGS.map(l => ({ file: `${NEWS_PATH[l].slice(1)}feed.xml`, content: feed(ctx, l) })),
  ];
  return { pages, files, llms: llmsSection(ctx) };
}

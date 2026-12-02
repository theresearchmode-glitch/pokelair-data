// Google structured data (JSON-LD) for nastyplot.org public builds (ZERO visible words).
// Values come strictly from docs/rebuild/seo-titles-draft.md and the route list.
// Note: SearchAction is intentionally omitted because the public site has no /?q= search URL (search is an in-page modal).
export const SITE_ORIGIN = 'https://nastyplot.org';

export function websiteJsonLd(homeRow = null) {
  const desc = (homeRow && homeRow.desc) ||
    'Build a winning Pokémon Champions team: Strength Score, damage calc, speed tiers, usage stats and winning tournament teams, updated every day.';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'NastyPlot',
    /* Sim, Dec 1: Google 'corrects' nastyplot to 'nasty plot' (the move); tell it both spellings are this site */
    alternateName: ['Nasty Plot', 'nastyplot.org'],
    url: SITE_ORIGIN + '/',
    description: desc,
  };
}

export function pokemonBreadcrumbJsonLd(name, displayName = '') {
  const clean = String(name || '').trim();
  if (!clean) return null;
  const label = String(displayName || clean).trim();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'NastyPlot',
        item: SITE_ORIGIN + '/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Pokémon A to Z', /* Sim, Nov 25: the A-to-Z page lists every Pokémon page; the visible trail says the same */
        item: SITE_ORIGIN + '/pokemon',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: label,
        item: SITE_ORIGIN + '/pokemon/' + encodeURIComponent(clean),
      },
    ],
  };
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': SITE_ORIGIN + '/#organization',
    name: 'NastyPlot',
    alternateName: 'Nasty Plot',
    url: SITE_ORIGIN + '/',
    /* Sim, Dec 1: our official accounts (Dos read the exact addresses, 10:39 AM), so Google ties the brand together */
    sameAs: ['https://x.com/NastyPlotHQ', 'https://www.youtube.com/@NastyPlotHQ'],
    logo: {
      '@type': 'ImageObject',
      url: SITE_ORIGIN + '/og-image.png',
      width: 720,
      height: 720,
    },
  };
}

export function homePageGraphJsonLd(homeRow = null) {
  const {'@context': _, ...wsBody} = websiteJsonLd(homeRow);
  const {'@context': __, ...orgBody} = organizationJsonLd();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {'@id': SITE_ORIGIN + '/#website', ...wsBody, publisher: {'@id': SITE_ORIGIN + '/#organization'}},
      orgBody,
    ],
  };
}

export function pokemonPageGraphJsonLd(name, displayName = '', homeRow = null, opts = null) {
  const ws = websiteJsonLd(homeRow);
  const bc = pokemonBreadcrumbJsonLd(name, displayName);
  if (!bc) return ws;
  const {'@context': _, ...wsBody} = ws;
  const {'@context': __, ...bcBody} = bc;
  const pageUrl = SITE_ORIGIN + '/pokemon/' + encodeURIComponent(String(name || '').trim());
  const wp = {
    '@type': 'WebPage',
    '@id': pageUrl + '#webpage',
    url: pageUrl,
    name: (opts && opts.title) || String(displayName || name || '').trim(),
    isPartOf: {'@id': SITE_ORIGIN + '/#website'},
  };
  if (opts && opts.desc) wp.description = String(opts.desc);
  if (opts && opts.dateModified) wp.dateModified = String(opts.dateModified);
  if (opts && opts.imageUrl) {
    wp.primaryImageOfPage = {
      '@type': 'ImageObject',
      url: String(opts.imageUrl),
    };
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [{'@id': SITE_ORIGIN + '/#website', ...wsBody}, wp, bcBody],
  };
}

/* the Reg M-D guide (/reg-m-d, app/reg-guide.mjs): the page, its trail and the new Pokémon as a list of their pages */
export function regGuideJsonLd({title, desc, dateModified, mons}) {
  const url = SITE_ORIGIN + '/reg-m-d';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {'@type': 'WebPage', '@id': url + '#webpage', url, name: title, description: desc, dateModified: String(dateModified || ''), isPartOf: {'@type': 'WebSite', name: 'NastyPlot', url: SITE_ORIGIN + '/'}, about: {'@type': 'Thing', name: 'Pokémon Champions Regulation M-D'}},
      {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'NastyPlot', item: SITE_ORIGIN + '/'}, {'@type': 'ListItem', position: 2, name: 'Regulation M-D', item: url}]},
      {'@type': 'ItemList', name: 'New Pokémon in Regulation M-D', numberOfItems: mons.length, itemListElement: mons.map(([name, path], i) => ({'@type': 'ListItem', position: i + 1, name, url: SITE_ORIGIN + path}))},
    ],
  };
}

export function jsonLdScriptTag(obj) {
  const json = JSON.stringify(obj).replace(/</g, '\\u003c');
  return `<script type="application/ld+json" id="np-jsonld">${json}</script>`;
}

import fs from 'node:fs';
import path from 'node:path';
import { BOARDS, DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from '../src/data/defaultCatalog.js';

/**
 * Build-time SEO + Pinterest support, driven by the catalog and VITE_SITE_URL:
 *  - injects canonical / Open Graph / Twitter / JSON-LD tags into index.html
 *  - writes sitemap.xml and a robots.txt that points at it
 *  - writes /p/<id>/index.html for every product: a static page with Open Graph tags
 *    (Pinterest and other scrapers do not run JavaScript) that redirects people into
 *    the live storefront at /#find=<id>
 */
const RASTER = /\.(webp|jpe?g|png|gif)$/i;

const esc = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const jsonForHtml = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

export default function seoPlugin({ siteUrl = '', pinterestVerify = '' } = {}) {
  const site = siteUrl.replace(/\/+$/, '');
  const brand = DEFAULT_SETTINGS.brandName;
  const absolute = (p) => (/^https?:\/\//i.test(p) ? p : `${site}/${String(p).replace(/^\.?\//, '')}`);

  const featured = DEFAULT_PRODUCTS.find((p) => p.featured) || DEFAULT_PRODUCTS[0];
  const siteImage = [featured, ...DEFAULT_PRODUCTS].find((p) => p && RASTER.test(p.imageUrl || ''))?.imageUrl;

  let outDir = 'dist';
  let isBuild = false;

  return {
    name: 'atelier-seo',

    configResolved(config) {
      isBuild = config.command === 'build';
      outDir = path.resolve(config.root, config.build.outDir);
    },

    transformIndexHtml() {
      const tags = [
        { tag: 'meta', attrs: { name: 'theme-color', content: '#FAF7F2' }, injectTo: 'head' },
        { tag: 'meta', attrs: { property: 'og:site_name', content: brand }, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'twitter:card', content: siteImage && site ? 'summary_large_image' : 'summary' }, injectTo: 'head' },
      ];
      if (pinterestVerify) {
        tags.push({ tag: 'meta', attrs: { name: 'p:domain_verify', content: pinterestVerify }, injectTo: 'head' });
      }
      if (site) {
        tags.push(
          { tag: 'link', attrs: { rel: 'canonical', href: `${site}/` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:url', content: `${site}/` }, injectTo: 'head' }
        );
        if (siteImage) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:image', content: absolute(siteImage) }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: absolute(siteImage) }, injectTo: 'head' }
          );
        }
        const jsonLd = {
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'WebSite', name: brand, url: `${site}/`, description: DEFAULT_SETTINGS.tagline },
            {
              '@type': 'ItemList',
              name: `${brand} curated finds`,
              itemListElement: DEFAULT_PRODUCTS.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                url: `${site}/p/${encodeURIComponent(p.id)}/`,
                name: p.title,
                ...(RASTER.test(p.imageUrl || '') ? { image: absolute(p.imageUrl) } : {}),
              })),
            },
          ],
        };
        tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, children: jsonForHtml(jsonLd), injectTo: 'head' });
      }
      return tags;
    },

    closeBundle() {
      if (!isBuild) return;
      if (!site) {
        console.warn(
          '\n[seo] VITE_SITE_URL is not set: skipping sitemap.xml and /p/<id>/ Pinterest share pages.\n' +
            '      Set it (e.g. VITE_SITE_URL=https://shop.example.com) before your production build.\n'
        );
        return;
      }

      const today = new Date().toISOString().slice(0, 10);
      const boardName = Object.fromEntries(BOARDS.map((b) => [b.id, b.name]));

      for (const p of DEFAULT_PRODUCTS) {
        const pageUrl = `${site}/p/${encodeURIComponent(p.id)}/`;
        const target = `${site}/#find=${encodeURIComponent(p.id)}`;
        const image = RASTER.test(p.imageUrl || '') ? absolute(p.imageUrl) : siteImage ? absolute(siteImage) : '';
        const description = `${p.curatorNote} (${boardName[p.boardId] || 'curated find'})`; 
        const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)} | ${esc(brand)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(pageUrl)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(brand)}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(pageUrl)}">
${image ? `<meta property="og:image" content="${esc(image)}">\n<meta name="twitter:image" content="${esc(image)}">\n` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<script>location.replace(${jsonForHtml(target)});</script>
</head>
<body>
<p><a href="${esc(target)}">${esc(p.title)}</a>: ${esc(p.curatorNote)}</p>
</body>
</html>
`;
        const dir = path.join(outDir, 'p', p.id);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html);
      }

      const urls = [`${site}/`, ...DEFAULT_PRODUCTS.map((p) => `${site}/p/${encodeURIComponent(p.id)}/`)];
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${today}</lastmod></url>`)
          .join('\n')}\n</urlset>\n`
      );
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
      console.log(`[seo] wrote sitemap.xml, robots.txt and ${DEFAULT_PRODUCTS.length} product share pages for ${site}`);
    },
  };
}

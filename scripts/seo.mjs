// Après le build : une page HTML par route du site vitrine, avec son titre, sa description,
// son aperçu de partage (Open Graph), ses données structurées et son texte déjà rendu,
// plus le sitemap, le robots.txt, la page 404 et la coquille de l'outil (/app).
// Les robots et les aperçus Discord/WhatsApp lisent le HTML sans exécuter le JavaScript.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const seo = JSON.parse(readFileSync(join(root, 'src/site/seo.json'), 'utf8'))
// Une seule adresse officielle, même pour le build Vercel : les copies (vercel.app, pages.dev)
// renvoient Google vers kollabdev.tech au lieu de se faire concurrence.
const site = (process.env.SITE_URL || seo.structured.url).replace(/\/$/, '')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const base = readFileSync(join(dist, 'index.html'), 'utf8')

const isEn = (p) => p === '/en' || p.startsWith('/en/')
const abs = (p) => site + (p === '/' ? '/' : p)
// Paires français / anglais pour les balises hreflang.
const alternates = new Map()
for (const [fr, en] of seo.alternates ?? []) {
  alternates.set(fr, { fr, en })
  alternates.set(en, { fr, en })
}

// Rendu du site en HTML : build serveur de src/site/ssr.tsx, puis une page par adresse.
const ssrDir = join(root, 'node_modules/.kollab-ssr')
await build({ logLevel: 'warn', build: { ssr: 'src/site/ssr.tsx', outDir: ssrDir, emptyOutDir: true, copyPublicDir: false } })
async function prerender(path) {
  // Le site lit l'adresse au chargement du module : un faux `window` par page, et un import neuf.
  globalThis.window = { location: { pathname: path, search: '', hash: '' } }
  const mod = await import(`${pathToFileURL(join(ssrDir, 'ssr.js')).href}?p=${encodeURIComponent(path)}`)
  return mod.render()
}
// Questions de la page FAQ, pour les données structurées FAQPage.
globalThis.window = { location: { pathname: '/faq', search: '', hash: '' } }
const ssrMod = await import(pathToFileURL(join(ssrDir, 'ssr.js')).href)
const faqItems = { fr: ssrMod.faq('fr'), en: ssrMod.faq('en') }

const legalPaths = new Set(Object.keys(seo.pages).filter((p) => /mentions|legal|cgu|cgv|terms|confidentialite|privacy|cookies/.test(p)))
function structured(path) {
  const en = isEn(path)
  const s = seo.structured
  const org = { '@type': 'Organization', '@id': `${site}/#org`, name: 'Kollab', url: `${site}/`, logo: site + s.logo, sameAs: [s.github] }
  const graph = [org, { '@type': 'WebSite', '@id': `${site}/#site`, name: 'Kollab', url: `${site}/`, inLanguage: ['fr', 'en'], publisher: { '@id': `${site}/#org` } }]
  if (path === '/' || path === '/en' || path === '/tarifs' || path === '/en/pricing') {
    graph.push({
      '@type': 'SoftwareApplication',
      name: 'Kollab',
      url: `${site}${en ? '/en' : '/'}`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, Windows, macOS, Linux, iOS, Android',
      description: seo.pages[en ? '/en' : '/'].description,
      inLanguage: en ? 'en' : 'fr',
      publisher: { '@id': `${site}/#org` },
      offers: s.offers.map((o) => ({
        '@type': 'Offer',
        name: en ? o.en : o.fr,
        price: o.price,
        priceCurrency: 'EUR',
        url: `${site}${en ? '/en/pricing' : '/tarifs'}`,
        ...(o.unit ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: o.price, priceCurrency: 'EUR', unitCode: o.unit } } : {}),
      })),
    })
  }
  if (path === '/faq' || path === '/en/faq') {
    graph.push({
      '@type': 'FAQPage',
      url: abs(path),
      inLanguage: en ? 'en' : 'fr',
      mainEntity: faqItems[en ? 'en' : 'fr'].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    })
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

function render(path, { title, description }, body) {
  const url = abs(path)
  const en = isEn(path)
  const alt = alternates.get(path)
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Kollab" />`,
    `<meta property="og:locale" content="${en ? 'en_GB' : 'fr_FR'}" />`,
    ...(alt
      ? [
          `<link rel="alternate" hreflang="fr" href="${abs(alt.fr)}" />`,
          `<link rel="alternate" hreflang="en" href="${abs(alt.en)}" />`,
          `<link rel="alternate" hreflang="x-default" href="${abs(alt.fr)}" />`,
        ]
      : []),
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${site}/${en ? 'og-en.png' : 'og.png'}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${structured(path)}</script>`,
  ].join('\n    ')
  const head = base
    .replace('<html lang="fr">', `<html lang="${en ? 'en' : 'fr'}">`)
    .replace(/<title>.*?<\/title>/s, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `    ${tags}\n  </head>`)
  return withBody(head, body)
}

// Styles et code du site chargés dès le <head> : le texte déjà rendu s'affiche mis en forme, sans saut.
const siteAssets = readdirSync(join(dist, 'assets'))
  .filter((f) => /^Site-[\w-]+\.(css|js)$/.test(f))
  .map((f) => (f.endsWith('.css') ? `<link rel="stylesheet" crossorigin href="/assets/${f}">` : `<link rel="modulepreload" crossorigin href="/assets/${f}">`))
  .join('\n    ')

/** Pose le site déjà rendu dans #root ; main.tsx le reprend (hydrateRoot) sans le redessiner. */
const withBody = (html, body) =>
  body
    ? html.replace('</head>', () => `  ${siteAssets}\n  </head>`).replace('<div id="root"></div>', () => `<div id="root" data-ssr>${body}</div>`)
    : html

// Coquilles sans texte du site, jamais indexées : l'outil (/app) et la page 404.
const noindex = (html, title) =>
  html.replace(/<title>.*?<\/title>/s, `<title>${esc(title)}</title>\n    <meta name="robots" content="noindex" />`)
mkdirSync(join(dist, 'app'), { recursive: true })
writeFileSync(join(dist, 'app/index.html'), noindex(base, 'Kollab'))
writeFileSync(join(dist, '404.html'), noindex(base, 'Page introuvable · Kollab'))
// Cloudflare Pages : avec un 404.html, il faut dire que toutes les adresses de l'outil ouvrent /app.
writeFileSync(join(dist, '_redirects'), '/app/* /app/ 200\n/c/* /app/ 200\n')

for (const [path, meta] of Object.entries(seo.pages)) {
  const html = render(path, meta, await prerender(path))
  // /faq → faq.html, pas faq/index.html : Cloudflare Pages redirige alors /faq/ vers /faq (l'adresse canonique).
  // Avec faq/index.html, il faisait l'inverse (/faq → /faq/) et Google voyait deux adresses par page.
  const file = path === '/' ? join(dist, 'index.html') : join(dist, `${path.slice(1)}.html`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

const today = new Date().toISOString().slice(0, 10)
const urls = Object.keys(seo.pages)
  .map((p) => {
    const alt = alternates.get(p)
    const links = alt
      ? `\n    <xhtml:link rel="alternate" hreflang="fr" href="${abs(alt.fr)}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${abs(alt.en)}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(alt.fr)}"/>\n  `
      : ''
    const priority = p === '/' || p === '/en' ? '1.0' : legalPaths.has(p) ? '0.3' : '0.8'
    return `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod><priority>${priority}</priority>${links}</url>`
  })
  .join('\n')
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /app\n\nSitemap: ${site}/sitemap.xml\n`)
rmSync(ssrDir, { recursive: true, force: true })
console.log(`SEO : ${Object.keys(seo.pages).length} pages, sitemap pour ${site}`)

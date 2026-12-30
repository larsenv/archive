// Generates the crawlable side of the site: static catalog and theme pages, sitemap,
// robots.txt, llms.txt and the JSON data. Search engines and AI crawlers that
// do not run JavaScript can read the whole archive from these.
import { readdirSync, readFileSync } from 'node:fs'

export const SITE = 'https://theme.mariocube.com'

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const escapeHtml = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

export function safeUrl (value) {
  try {
    const parsed = new URL(String(value))
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href
  } catch {
    // Invalid URL rejected below.
  }
  return ''
}

export const themePath = (theme) => `/theme/${theme.id}.html`

export function groupBySoftware (themes) {
  const groups = new Map()
  for (const theme of themes) {
    if (!groups.has(theme.software)) groups.set(theme.software, [])
    groups.get(theme.software).push(theme)
  }
  return [...groups]
    .map(([software, list]) => ({
      software,
      path: `/themes/${slug(software)}.html`,
      themes: list.sort((a, b) => a.name.localeCompare(b.name))
    }))
    .sort((a, b) => b.themes.length - a.themes.length)
}

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

function catalogPage ({ software, path, themes }, groups) {
  const title = `${software} themes for Wii (${themes.length}) - Spiffy360 Archive`
  const description = `Download ${themes.length} ${software} themes for the Nintendo Wii, preserved from the Spiffy360 theme site.`
  const rows = themes.map((t) => {
    const rating = t.votes ? `${t.rating}/10 from ${t.votes} votes` : 'no votes'
    const href = safeUrl(t.url)
    const download = href ? ` (<a href="${escapeHtml(href)}" rel="nofollow noopener noreferrer">download</a>)` : ''
    return `<li id="theme-${escapeHtml(t.id)}"><a href="${themePath(t)}">${escapeHtml(t.name)}</a> by ${escapeHtml(t.createdBy)}, ${escapeHtml(String(t.updated || t.added).slice(0, 10))}, ${rating}${download}</li>`
  }).join('\n')
  const nav = groups.map((g) => `<a href="${g.path}">${escapeHtml(g.software)}</a>`).join(' | ')
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${SITE}${path}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/icon-512.png">
${jsonLd({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Spiffy360 Archive', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: `${software} themes`, item: `${SITE}${path}` }
    ]
  })}
<link rel="stylesheet" href="/fonts/rodin.css">
<style>body{background:#121212;color:#eee;font:16px/1.6 rodin,system-ui,sans-serif;max-width:52rem;margin:0 auto;padding:1rem}a{color:#64b5f6}</style>
</head>
<body>
<p><a href="/">Spiffy360 Archive</a></p>
<h1>${escapeHtml(software)} themes for Wii</h1>
<p>${escapeHtml(description)}</p>
<ul>
${rows}
</ul>
<nav><p>${nav}</p></nav>
</body>
</html>
`
}

function themePage (theme, group, previewIds) {
  const path = themePath(theme)
  const title = `${theme.name} - ${theme.software} theme for Wii - Spiffy360 Archive`
  const description = `Download ${theme.name}, a ${theme.software} theme for the Nintendo Wii by ${theme.createdBy}.`
  const hasPreview = previewIds.has(String(theme.id))
  const image = hasPreview ? `${SITE}/img/${theme.id}.jpg` : `${SITE}/icon-512.png`
  const imgTag = hasPreview
    ? `<img src="/img/${theme.id}.jpg" alt="Preview of the ${escapeHtml(theme.name)} theme for ${escapeHtml(theme.software)}">\n`
    : ''
  const rating = theme.votes ? `${theme.rating} / 10 from ${theme.votes} votes` : 'No votes'
  const supported = theme.supportedVersion
    ? `<p>Supported Software: ${escapeHtml(theme.software)} ${escapeHtml(theme.supportedVersion)}</p>\n`
    : ''
  const href = safeUrl(theme.url)
  const download = href
    ? `<p><a href="${escapeHtml(href)}" rel="nofollow noopener noreferrer">Download</a></p>\n`
    : ''
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${SITE}${path}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="${hasPreview ? 'summary_large_image' : 'summary'}">
${jsonLd({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Spiffy360 Archive', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: `${theme.software} themes`, item: `${SITE}${group.path}` },
      { '@type': 'ListItem', position: 3, name: theme.name, item: `${SITE}${path}` }
    ]
  })}
<link rel="stylesheet" href="/fonts/rodin.css">
<style>body{background:#121212;color:#eee;font:16px/1.6 rodin,system-ui,sans-serif;max-width:52rem;margin:0 auto;padding:1rem}a{color:#64b5f6}img{max-width:100%;height:auto}</style>
</head>
<body>
<p><a href="/">Spiffy360 Archive</a> &rsaquo; <a href="${group.path}">${escapeHtml(theme.software)} themes</a></p>
<h1>${escapeHtml(theme.name)}</h1>
${imgTag}<p>uploaded by ${escapeHtml(theme.createdBy)} on ${escapeHtml(String(theme.updated || theme.added).slice(0, 10))}</p>
${supported}<p>${rating}</p>
${download}</body>
</html>
`
}

export function getPreviewIds () {
  return readdirSync(new URL('./public/img', import.meta.url))
    .filter((file) => file.endsWith('.jpg'))
    .map((file) => file.slice(0, -4))
}

export function buildSeoFiles (themes, previewList = getPreviewIds()) {
  const previewIds = new Set(previewList.map(String))
  const groups = groupBySoftware(themes)
  const urls = ['/', ...groups.map((g) => g.path), ...themes.map(themePath)]
  const list = groups
    .map((g) => `- [${g.software} themes](${SITE}${g.path}): ${g.themes.length} themes`)
    .join('\n')

  return {
    'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
    'llms.txt': `# Spiffy360 Archive\n\n> An archive of ${themes.length} Nintendo Wii homebrew themes originally published on Spiffy360, each with a preview image, author, date, user rating and download link.\n\n## Catalog\n\n${list}\n\n## Data\n\n- [themes.json](${SITE}/themes.json): every theme as JSON. Preview images are at ${SITE}/img/{id}.jpg\n- [Full download archive](https://archive.org/download/spiffy360_wii_downloads/)\n`,
    'themes.json': JSON.stringify(themes),
    ...Object.fromEntries(groups.map((g) => [g.path.slice(1), catalogPage(g, groups)])),
    ...Object.fromEntries(groups.flatMap((g) => g.themes.map((t) => [themePath(t).slice(1), themePage(t, g, previewIds)])))
  }
}

const PREVIEW_VIRTUAL_ID = 'virtual:previews'
const PREVIEW_RESOLVED_ID = `\0${PREVIEW_VIRTUAL_ID}`

export default function seo () {
  const themes = JSON.parse(readFileSync(new URL('./src/assets/meta.json', import.meta.url)))
  const groups = groupBySoftware(themes)
  const previewIds = getPreviewIds()
  return {
    name: 'seo',
    resolveId (id) {
      if (id === PREVIEW_VIRTUAL_ID) return PREVIEW_RESOLVED_ID
    },
    load (id) {
      if (id === PREVIEW_RESOLVED_ID) return `export default ${JSON.stringify(previewIds)}`
    },
    transformIndexHtml (html) {
      const links = groups
        .map((g) => `<li><a href="${g.path}">${escapeHtml(g.software)} themes (${g.themes.length})</a></li>`)
        .join('')
      return html
        .replaceAll('%THEME_COUNT%', String(themes.length))
        .replace('<!-- static-catalog -->', `<ul>${links}</ul>`)
    },
    generateBundle () {
      for (const [fileName, source] of Object.entries(buildSeoFiles(themes))) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    }
  }
}

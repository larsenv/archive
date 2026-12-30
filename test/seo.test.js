import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildSeoFiles, escapeHtml, slug, themePath } from '../seo.js'

const themes = JSON.parse(readFileSync(new URL('../src/assets/meta.json', import.meta.url)))

test('slug and escaping', () => {
  assert.equal(slug('Configurable USB Loader'), 'configurable-usb-loader')
  assert.equal(escapeHtml('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;')
})

test('every theme is on a catalog page and every page is in the sitemap', () => {
  const files = buildSeoFiles(themes)
  const pages = Object.keys(files).filter((f) => f.startsWith('themes/'))
  const listed = pages.reduce((n, f) => n + files[f].match(/<li id="theme-/g).length, 0)
  assert.equal(listed, themes.length)
  for (const page of pages) assert.ok(files['sitemap.xml'].includes(`/${page}<`))
})

test('every theme has its own page, linked from its catalog and in the sitemap', () => {
  const files = buildSeoFiles(themes)
  for (const theme of themes) {
    const path = themePath(theme)
    assert.ok(files[path.slice(1)].includes(theme.url.replace(/&/g, '&amp;')))
    assert.ok(files[`themes/${slug(theme.software)}.html`].includes(`href="${path}"`))
    assert.ok(files['sitemap.xml'].includes(`${path}<`))
  }
})

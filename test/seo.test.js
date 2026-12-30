import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildSeoFiles, escapeHtml, slug } from '../seo.js'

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

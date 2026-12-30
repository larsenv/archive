import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildSeoFiles, escapeHtml, safeUrl, slug, themePath } from '../seo.js'

const themes = JSON.parse(readFileSync(new URL('../src/assets/meta.json', import.meta.url)))

test('slug and escaping', () => {
  assert.equal(slug('Configurable USB Loader'), 'configurable-usb-loader')
  assert.equal(slug(' --Test-- '), 'test')
  assert.equal(escapeHtml('<a href="x">\'&</a>'), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&lt;/a&gt;')
})

test('safeUrl only allows http and https URLs', () => {
  assert.equal(safeUrl('https://example.com/a.zip'), 'https://example.com/a.zip')
  assert.equal(safeUrl('http://example.com/a.zip'), 'http://example.com/a.zip')
  assert.equal(safeUrl('hhttps://example.com/a.zip'), '')
  assert.equal(safeUrl('javascript:alert(1)'), '')
  assert.equal(safeUrl('data:text/html,hi'), '')
  assert.equal(safeUrl('not a url'), '')
})

test('every theme has a unique id, valid URL, and valid date', () => {
  const ids = new Set()
  for (const theme of themes) {
    assert.ok(!ids.has(theme.id), `duplicate id: ${theme.id}`)
    ids.add(theme.id)
    assert.ok(safeUrl(theme.url), `invalid url for theme ${theme.id}: ${theme.url}`)
    assert.ok(!Number.isNaN(Date.parse(theme.updated || theme.added)), `invalid date for theme ${theme.id}`)
  }
})

test('every theme is on a catalog page and every page is in the sitemap', () => {
  const files = buildSeoFiles(themes)
  const pages = Object.keys(files).filter((f) => f.startsWith('themes/'))
  const listed = pages.reduce((n, f) => n + files[f].match(/<li id="theme-/g).length, 0)
  assert.equal(listed, themes.length)
  for (const page of pages) {
    assert.ok(files['sitemap.xml'].includes(`/${page}<`))
    assert.ok(!/href="(?!https?:\/\/|\/)/i.test(files[page]), `unsafe href in ${page}`)
  }
})

test('catalog page drops unsafe javascript URLs', () => {
  const files = buildSeoFiles([{
    id: '1',
    name: 'Bad',
    createdBy: 'Tester',
    votes: 0,
    rating: null,
    software: 'WiiFlow',
    added: '2020-01-01T00:00:00Z',
    updated: '2020-01-01T00:00:00Z',
    url: 'javascript:alert(1)'
  }])
  assert.ok(!files['themes/wiiflow.html'].includes('javascript:'))
  assert.ok(!files['theme/1.html'].includes('javascript:'))
  assert.ok(files['themes/wiiflow.html'].includes('>Bad</a> by Tester'))
})

test('every theme has its own page, linked from its catalog and in the sitemap', () => {
  const files = buildSeoFiles(themes)
  for (const theme of themes) {
    const path = themePath(theme)
    assert.ok(files[path.slice(1)].includes(theme.url.replace(/&/g, '&amp;')))
    assert.ok(!/href="(?!https?:\/\/|\/)/i.test(files[path.slice(1)]), `unsafe href in ${path}`)
    assert.ok(files[`themes/${slug(theme.software)}.html`].includes(`href="${path}"`))
    assert.ok(files['sitemap.xml'].includes(`${path}<`))
  }
})

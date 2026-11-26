// Gera os PNGs do ícone a partir de public/icon.svg: node scripts/icons.cjs (precisa do playwright)
const { chromium } = require('playwright')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const pub = path.join(__dirname, '../public')
;(async () => {
  const svg = readFileSync(path.join(pub, 'icon.svg'), 'utf8')
  const browser = await chromium.launch()
  for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } })
    await page.setContent(`<style>*{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`)
    await page.screenshot({ path: path.join(pub, name) })
  }
  await browser.close()
})()

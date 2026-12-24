// Make a portable copy of the exact two entry points built for Sites.
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const read = file => readFileSync(join('dist', file), 'utf8')
const types = { '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.otf': 'font/otf' }
function embed(file) {
  return 'data:' + types[extname(file)] + ';base64,' + readFileSync(join('dist', file)).toString('base64')
}
const images = Object.fromEntries(['plane.png','synco.png','peak.jpg','chess.jpg','chess.svg'].map(name=>[name, embed(name)]))
const fonts = []
async function entry(file) {
  const html = read(file)
  const js = html.match(/<script [^>]*src="([^"]+)"/)[1]
  const css = html.match(/<link rel="stylesheet" [^>]*href="([^"]+)"/)[1]
  const result = await build({entryPoints:[join('dist',js)],bundle:true,format:'iife',target:'es2020',minify:true,write:false,charset:'utf8'})
  const code = result.outputFiles[0].text
    .replace(/"(\.?\/)(plane\.png|synco\.png|peak\.jpg|chess\.jpg|chess\.svg)"/g, (original, path, image) => original === '"/chess.svg"' ? original : 'offlineFiles['+JSON.stringify(image)+']')
    .replaceAll('href:"/editor.html"', 'href:"#publication"')
    .replaceAll('href:"#editor"', 'href:"#publication"')
    .replaceAll('href:"/"', 'href:"#top"')
    .replaceAll('</script','<\\/script')
  const style = read(css).replace(/@font-face\{[^}]+\}/g, font => {
    if (!fonts.includes(font)) fonts.push(font)
    return ''
  })
  const title = html.match(/<title>([^<]+)<\/title>/)[1]
  return {code,style,title}
}
const home = await entry('index.html')
const editor = await entry('editor.html')
const fontStyle = fonts.join('').replace(/url\((\/assets\/[^)]+)\)/g, (_, file) => 'url(' + embed(file) + ')')
const page = [
  '<!doctype html><html lang="ru"><head><meta charset="UTF-8"/>',
  '<meta name="viewport" content="width=device-width, initial-scale=1.0"/>',
  '<meta name="theme-color" content="#0d0d0d"/><title>'+home.title+'</title>',
  '<link rel="icon" type="image/svg+xml" href="'+embed('synco.svg')+'"/>',
  '<style>'+fontStyle+'</style></head><body><div id="app"></div>',
  '<noscript>Для просмотра сайта включите JavaScript в браузере.</noscript>',
  '<script type="module">',
  'const offlineFiles='+JSON.stringify(images)+';',
  'const editing=location.hash==="#publication";',
  'if("scrollRestoration" in history) history.scrollRestoration="manual";',
  'window.addEventListener("hashchange",()=>{if(editing!==(location.hash==="#publication")) location.reload()});',
  'const style=document.createElement("style");',
  'style.textContent=editing?'+JSON.stringify(editor.style)+':'+JSON.stringify(home.style)+';',
  'document.head.appendChild(style);',
  'if(editing){document.title='+JSON.stringify(editor.title)+';'+editor.code+'}else{'+home.code+'}',
  '</script>',
  '<!--\n'+read('licenses.txt').replaceAll('--','—')+'\n-->',
  '</body></html>'
].join('\n')
if (page.includes('href:"/editor.html"') || page.includes('src="/assets/')) throw new Error('В сборке остались внешние ссылки')
writeFileSync('SyncoHome.html',page)

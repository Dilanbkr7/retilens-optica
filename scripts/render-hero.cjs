/*
 Renderiza el ojo del hero (escritorio y celular) a imágenes WebP en
 public/hero/. Así el navegador del cliente no dibuja nada al cargar.
 Las 7 capas del despiece salen de otra parte: scripts/cut-layers.py las
 recorta de la imagen de referencia.

   node scripts/render-hero.cjs

 Usa Playwright (Chromium) y los pintores de scripts/hero-paint/*.ts.
 Si cambias un pintor o las proporciones, vuelve a correrlo.
*/
const fs=require('fs'),path=require('path'),ts=require('typescript')
const {chromium}=require('playwright')

const root=path.join(__dirname,'..'),out=path.join(root,'public','hero')
// Composiciones del ojo: escritorio (horizontal) y celular (vertical). Deben coincidir con EYES en app/EyeMacro.tsx.
const EYES=[
 {name:'ojo-escritorio',w:2400,h:1500,compact:false,quality:.8},
 {name:'ojo-celular',w:1200,h:2100,compact:true,quality:.8},
]

// Une los pintores en un solo script de navegador (sin import/export).
const source=['iris','eye'].map(f=>fs.readFileSync(path.join(__dirname,'hero-paint',f+'.ts'),'utf8')
 .replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText

;(async()=>{
 const browser=await chromium.launch()
 const page=await browser.newPage()
 await page.setContent('<!doctype html><body></body>')
 await page.addScriptTag({content:js})
 const save=(name,url)=>{fs.writeFileSync(path.join(out,name+'.webp'),Buffer.from(url.split(',')[1],'base64'));console.log(name,Math.round(fs.statSync(path.join(out,name+'.webp')).size/1024)+' KB')}
 for(const e of EYES){
  const url=await page.evaluate(({w,h,compact,quality})=>{const c=document.createElement('canvas');paintEye(c,w,h,compact);return c.toDataURL('image/webp',quality)},e)
  save(e.name,url)
 }
 await browser.close()
})()

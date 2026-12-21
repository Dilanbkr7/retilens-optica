/*
 Renderiza el ojo del hero y las 7 capas del despiece a imágenes WebP en
 public/hero/. Así el navegador del cliente no dibuja nada al cargar.

   node scripts/render-hero.cjs

 Usa Playwright (Chromium) y los pintores de scripts/hero-paint/*.ts.
 Si cambias un pintor o las proporciones, vuelve a correrlo.
*/
const fs=require('fs'),path=require('path'),ts=require('typescript')
const {chromium}=require('playwright')

const root=path.join(__dirname,'..'),out=path.join(root,'public','hero')
// Mismas proporciones (alto / ancho) que LAYERS en app/EyeLayers.tsx.
const LAYERS={lagrima:.26,cornea:.32,iris:.34,cristalino:.4,vitreo:.5,retina:.46,esclera:.46}
// Composiciones del ojo: escritorio (horizontal) y celular (vertical). Deben coincidir con EYES en app/EyeMacro.tsx.
const EYES=[
 {name:'ojo-escritorio',w:2400,h:1500,compact:false,quality:.8},
 {name:'ojo-celular',w:1200,h:2100,compact:true,quality:.8},
]

// Une los pintores en un solo script de navegador (sin import/export).
const source=['iris','eye','layers'].map(f=>fs.readFileSync(path.join(__dirname,'hero-paint',f+'.ts'),'utf8')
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
 for(const [id,ratio] of Object.entries(LAYERS)){
  const url=await page.evaluate(({id,ratio})=>{const c=document.createElement('canvas');paintLayer(c,id,ratio);return c.toDataURL('image/webp',.85)},{id,ratio})
  save('capa-'+id,url)
 }
 await browser.close()
})()

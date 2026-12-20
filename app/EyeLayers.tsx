'use client'
import {useEffect,useRef,type RefObject} from 'react'
import gsap from 'gsap'
import {paintLayer} from './layerArt'
import type {Scene} from './scrollStory'
import Dust from './Dust'

/*
 Escena 2 del hero · Las capas del ojo.
 Sale de la pupila de la escena 1 y llega ya abierto y alineado: siete capas,
 cada una con el servicio que la cuida (enlaza a su tarjeta).
*/
type Layer={id:string,name:string,service:string,href:string,ratio:number}

// ratio = alto / ancho del dibujo de cada capa (layerArt.ts).
const LAYERS:Layer[]=[
 {id:'lagrima',name:'Película lagrimal',service:'Superficie ocular',href:'#s-lagrimal',ratio:.26},
 {id:'cornea',name:'Córnea',service:'Lentes de contacto',href:'#g-contacto',ratio:.32},
 {id:'iris',name:'Iris y pupila',service:'Examen visual',href:'#s-examen',ratio:.34},
 {id:'cristalino',name:'Cristalino',service:'Progresivos',href:'#g-optica',ratio:.4},
 {id:'vitreo',name:'Cuerpo vítreo',service:'Control de miopía',href:'#s-miopia',ratio:.5},
 {id:'retina',name:'Retina',service:'Rehabilitación',href:'#g-terapia',ratio:.46},
 {id:'esclera',name:'Esclera',service:'Prótesis oculares',href:'#s-protesis',ratio:.46},
]

export default function EyeLayers({scene}:{scene:RefObject<Scene|null>}){
 const root=useRef<HTMLDivElement>(null)
 // Cada capa se pinta una vez en su canvas.
 useEffect(()=>{root.current!.querySelectorAll<HTMLCanvasElement>('[data-art] canvas').forEach((cv,i)=>paintLayer(cv,LAYERS[i].id,LAYERS[i].ratio))},[])

 useEffect(()=>{
  const stage=root.current!
  const $=(s:string)=>stage.querySelector<HTMLElement>(s)!,$$=(s:string)=>Array.from(stage.querySelectorAll<HTMLElement>(s))
  const layers=$$('[data-layer]'),cam=$('[data-cam]'),stack=$('[data-stack]')
  // Alturas y posiciones (en px) según el ancho del despiece.
  const geo={W:0,heights:[] as number[],open:[] as number[],closed:[] as number[],total:0,fit:1}
  function layout(){
   const W=stack.clientWidth,gap=W*(innerWidth<800?.09:.05)
   geo.W=W;geo.heights=LAYERS.map(l=>l.ratio*W)
   let y=0;geo.open=geo.heights.map(h=>{const top=y;y+=h+gap;return top});geo.total=y-gap
   // Cerrado: las capas se encajan como un ojo compacto.
   const order=[0,.06,.12,.2,.3,.46,.5]
   geo.closed=order.map(k=>k*W)
   stack.style.height=geo.total+'px'
   // Escala para ver el ojo abierto completo; las etiquetas se compensan para seguir legibles.
   geo.fit=Math.min(1,stage.clientHeight*(innerWidth<800?.72:.8)/geo.total)
   stage.style.setProperty('--inv',String(1/geo.fit))
   layers.forEach((l,i)=>{l.style.height=geo.heights[i]+'px'})
  }
  layout()
  scene.current={layout,build(tl,at){
   const vh=()=>stage.clientHeight
   const openY=()=>(vh()/2-geo.total/2)*geo.fit+vh()*.025
   // Sale de la oscuridad de la pupila: el despiece llega ya alineado y completo.
   tl.fromTo(stage,{autoAlpha:0},{autoAlpha:1,duration:.1,ease:'none'},at-.32)
    .fromTo(cam,{y:openY,x:0,scale:()=>geo.fit*.25,rotation:-8},{y:openY,x:0,scale:()=>geo.fit,rotation:0,duration:.3,ease:'power3.out'},at-.32)
   layers.forEach((l,i)=>tl.fromTo(l,{y:()=>geo.closed[i]},{y:()=>geo.open[i],duration:.26,ease:'power3.out'},at-.3+i*.008))
   tl.fromTo($$('[data-label]'),{autoAlpha:0,x:(i:number)=>i%2?-24:24},{autoAlpha:1,x:0,duration:.08,stagger:.01,ease:'power2.out'},at-.17)
   // Las capas laten apenas, como si estuvieran vivas.
   const idle=layers.map((l,i)=>gsap.to(l.querySelector('canvas'),{y:-6-i%3*3,rotation:i%2?.8:-.8,duration:2.6+i*.3,yoyo:true,repeat:-1,ease:'sine.inOut'}))
   // Mouse: cada capa se desplaza según su lugar en la pila (2.5D).
   const movers=layers.map((l,i)=>({x:gsap.quickTo(l.querySelector('[data-art]'),'x',{duration:.9}),d:(i-3)*7}))
   const point=(e:PointerEvent)=>{if(e.pointerType!=='mouse')return;const nx=e.clientX/innerWidth-.5;for(const m of movers)m.x(nx*m.d)}
   addEventListener('pointermove',point)
   return ()=>{idle.forEach(t=>t.kill());removeEventListener('pointermove',point)}
  }}
  addEventListener('resize',layout)
  return ()=>{scene.current=null;removeEventListener('resize',layout)}
 },[scene])

 return <div ref={root} className="el" id="capas" aria-label="Las capas del ojo y los servicios de Retilens">
  <div className="el-glow" aria-hidden/>
  <Dust count={45}/>
  <div className="el-enter" data-enter><div className="el-cam" data-cam><div className="el-stack" data-stack>
   {LAYERS.map((layer,i)=><div key={layer.id} className="el-layer" data-layer data-side={i%2?'right':'left'}>
    <div className="el-art" data-art aria-hidden><canvas/></div>
    <div className="el-label" data-label><span>{layer.name}</span><a href={layer.href}>{layer.service} ↓</a></div>
   </div>)}
  </div></div></div>
 </div>
}

'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {paintIris} from './iris'
import {storyTimeline} from './scrollStory'
import Dust from './Dust'

/*
 Sección 2 · Las capas del ojo.
 El ojo se separa en capas (vista despiezada) y la cámara baja por ellas; el
 búho explica en cada una qué servicio de Retilens la cuida.
*/
type Layer={id:string,name:string,service:string,ratio:number,beat:string,art:(iris:string)=>ReactNode}

const glass=(id:string)=><radialGradient id={id} cx="50%" cy="30%" r="75%"><stop offset="0" stopColor="#ffffff" stopOpacity=".55"/><stop offset=".55" stopColor="#bfe9ff" stopOpacity=".16"/><stop offset="1" stopColor="#7fc8ff" stopOpacity=".35"/></radialGradient>

const LAYERS:Layer[]=[
 {id:'lagrima',name:'Película lagrimal',service:'Superficie ocular',ratio:.17,beat:'cornea',art:()=><svg viewBox="0 0 600 100">
  <defs><linearGradient id="lg-t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9ff7ff" stopOpacity=".7"/><stop offset="1" stopColor="#3ad1e6" stopOpacity=".15"/></linearGradient></defs>
  <path d="M40 88 Q300 -22 560 88 Q300 30 40 88Z" fill="url(#lg-t)" stroke="#c9fbff" strokeOpacity=".9" strokeWidth="2"/>
  <path d="M120 60 Q300 6 470 56" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round"/></svg>},
 {id:'cornea',name:'Córnea',service:'Lentes de contacto y esclerales',ratio:.21,beat:'cornea',art:()=><svg viewBox="0 0 600 120">
  <defs>{glass('co-g')}</defs>
  <path d="M30 112 Q300 -40 570 112 Q300 24 30 112Z" fill="url(#co-g)" stroke="#e8fbff" strokeOpacity=".95" strokeWidth="2.5"/>
  <path d="M110 74 Q240 8 380 20" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="5" strokeLinecap="round"/></svg>},
 {id:'iris',name:'Iris y pupila',service:'Examen visual',ratio:.3,beat:'iris',art:iris=><svg viewBox="0 0 600 180">
  <defs><clipPath id="ir-c"><circle r="250"/></clipPath><radialGradient id="ir-s" cx="50%" cy="40%" r="60%"><stop offset=".7" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".6"/></radialGradient></defs>
  <ellipse cx="300" cy="104" rx="262" ry="74" fill="#04101c"/>
  <g transform="translate(300 92) scale(1 .3)">{iris&&<image href={iris} x="-250" y="-250" width="500" height="500" clipPath="url(#ir-c)"/>}<circle r="250" fill="url(#ir-s)"/><circle r="250" fill="none" stroke="#9fd8ff" strokeOpacity=".5" strokeWidth="6"/></g></svg>},
 {id:'cristalino',name:'Cristalino',service:'Progresivos y multifocales',ratio:.36,beat:'cristalino',art:()=><svg viewBox="0 0 600 216">
  <defs>{glass('cr-g')}<linearGradient id="cr-m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff6b5a"/><stop offset=".5" stopColor="#c2271f"/><stop offset="1" stopColor="#5e0b0b"/></linearGradient></defs>
  <ellipse cx="300" cy="118" rx="270" ry="84" fill="none" stroke="url(#cr-m)" strokeWidth="38"/>
  <ellipse cx="300" cy="118" rx="270" ry="84" fill="none" stroke="#ffb3a6" strokeOpacity=".5" strokeWidth="2" strokeDasharray="3 9"/>
  {Array.from({length:28},(_,i)=>{const a=i/28*Math.PI*2;const f=(v:number)=>Math.round(v*10)/10;return <line key={i} x1={f(300+Math.cos(a)*250)} y1={f(118+Math.sin(a)*72)} x2={f(300+Math.cos(a)*150)} y2={f(108+Math.sin(a)*46)} stroke="#ffe0d6" strokeOpacity=".45" strokeWidth="1.2"/>})}
  <ellipse cx="300" cy="104" rx="150" ry="62" fill="url(#cr-g)" stroke="#f2fdff" strokeOpacity=".9" strokeWidth="2.5"/>
  <path d="M190 88 Q260 52 340 58" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="5" strokeLinecap="round"/></svg>},
 {id:'vitreo',name:'Cuerpo vítreo',service:'Control de miopía',ratio:.6,beat:'vitreo',art:()=><svg viewBox="0 0 600 360">
  <defs><radialGradient id="vi-g" cx="38%" cy="30%" r="75%"><stop offset="0" stopColor="#fff" stopOpacity=".65"/><stop offset=".45" stopColor="#d6f2ff" stopOpacity=".12"/><stop offset=".85" stopColor="#8fd0ff" stopOpacity=".22"/><stop offset="1" stopColor="#e8fbff" stopOpacity=".75"/></radialGradient></defs>
  <ellipse cx="300" cy="180" rx="200" ry="172" fill="url(#vi-g)" stroke="#eafcff" strokeOpacity=".8" strokeWidth="2"/>
  <path d="M150 190 Q230 120 300 190 T450 180" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2"/>
  <ellipse cx="230" cy="96" rx="60" ry="26" fill="#fff" fillOpacity=".55" transform="rotate(-24 230 96)"/></svg>},
 {id:'retina',name:'Retina',service:'Rehabilitación visual',ratio:.42,beat:'retina',art:()=><svg viewBox="0 0 600 252">
  <defs><linearGradient id="re-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffb36b"/><stop offset=".6" stopColor="#e2582a"/><stop offset="1" stopColor="#8c240f"/></linearGradient></defs>
  <path d="M40 30 C80 250 520 250 560 30 L520 30 C470 170 130 170 80 30Z" fill="url(#re-g)" stroke="#ffd2a8" strokeWidth="2"/>
  <ellipse cx="300" cy="40" rx="240" ry="26" fill="#f0703a" fillOpacity=".55" stroke="#ffcf9e" strokeOpacity=".7"/>
  {[[-1,1],[1,1],[-1,.6],[1,.6]].map(([s,k],i)=><path key={i} d={`M300 150 Q${300+s*90*k} ${120-20*k} ${300+s*200*k} ${60+30*(1-k)}`} fill="none" stroke="#7a0f06" strokeOpacity=".7" strokeWidth="2.5"/>)}
  <circle cx="300" cy="150" r="10" fill="#ffe9c9"/><circle cx="330" cy="118" r="6" fill="#5a1205"/>
  <rect x="290" y="168" width="20" height="84" rx="8" fill="#d8642c"/></svg>},
 {id:'esclera',name:'Esclera',service:'Prótesis oculares',ratio:.42,beat:'retina',art:()=><svg viewBox="0 0 600 252">
  <defs><linearGradient id="es-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".95"/><stop offset="1" stopColor="#c9d6e2" stopOpacity=".75"/></linearGradient></defs>
  <path d="M20 30 C70 268 530 268 580 30 L545 30 C495 190 105 190 55 30Z" fill="url(#es-g)" stroke="#fff" strokeWidth="2"/>
  <rect x="288" y="200" width="24" height="52" rx="9" fill="#c9d6e2"/></svg>},
]

export const LAYER_STOPS=['capas','cornea','iris','cristalino','vitreo','retina']

export default function EyeLayers(){
 const root=useRef<HTMLElement>(null)
 const [iris,setIris]=useState('')
 useEffect(()=>{setIris(paintIris(500,{pupil:.3}).toDataURL('image/webp',.85))},[])

 useEffect(()=>{
  const stage=root.current!
  const $=(s:string)=>stage.querySelector<HTMLElement>(s)!,$$=(s:string)=>Array.from(stage.querySelectorAll<HTMLElement>(s))
  const layers=$$('[data-layer]'),cam=$('[data-cam]'),stack=$('[data-stack]')
  // Alturas y posiciones (en px) según el ancho del despiece.
  const geo={W:0,heights:[] as number[],open:[] as number[],closed:[] as number[],total:0}
  function layout(){
   const W=stack.clientWidth,gap=W*.07
   geo.W=W;geo.heights=LAYERS.map(l=>l.ratio*W)
   let y=0;geo.open=geo.heights.map(h=>{const top=y;y+=h+gap;return top});geo.total=y-gap
   // Cerrado: las capas se encajan como un ojo compacto.
   const order=[0,.06,.12,.2,.3,.46,.5]
   geo.closed=order.map(k=>k*W)
   stack.style.height=geo.total+'px'
   layers.forEach((l,i)=>{l.style.height=geo.heights[i]+'px'})
  }
  layout()
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   stage.dataset.motion='on'
   ScrollTrigger.addEventListener('refreshInit',layout)
   const tl=storyTimeline(stage,LAYER_STOPS)
   const vh=()=>stage.clientHeight
   // Centro de una capa abierta, para llevar la cámara hasta ahí.
   const focus=(ids:string[])=>{const idx=ids.map(id=>LAYERS.findIndex(l=>l.id===id));const top=geo.open[idx[0]],bottom=geo.open[idx[idx.length-1]]+geo.heights[idx[idx.length-1]];return vh()/2-(top+bottom)/2}
   const closedCenter=()=>vh()*.52-(geo.closed[6]+geo.heights[6])/2
   layers.forEach((l,i)=>gsap.set(l,{y:()=>geo.closed[i]}))
   const aside=()=>innerWidth<800?0:innerWidth*.16
   gsap.set(cam,{y:closedCenter,x:aside,scale:1.05})
   gsap.set($$('[data-label]'),{autoAlpha:0})
   const stops:[number,string[]][]=[[1,['lagrima','cornea']],[2,['iris']],[3,['cristalino']],[4,['vitreo']],[5,['retina','esclera']]]
   // p0 → p1: el ojo se abre en capas.
   tl.to($('[data-intro]'),{autoAlpha:0,y:-30,duration:.3},0)
   layers.forEach((l,i)=>tl.to(l,{y:()=>geo.open[i],duration:.8,ease:'power3.inOut'},.08+i*.015))
   tl.to($$('[data-label]'),{autoAlpha:1,duration:.3,stagger:.03},.6)
   for(const [at,ids] of stops){
    tl.to(cam,{y:()=>focus(ids),x:0,scale:1,duration:.8,ease:'power2.inOut'},at-.85)
    layers.forEach((l,i)=>{
     const on=ids.includes(LAYERS[i].id)
     tl.to(l,{opacity:on?1:.22,scale:on?1.06:.96,duration:.5},at-.6)
    })
   }
   // Las capas laten apenas, como si estuvieran vivas.
   const idle=layers.map((l,i)=>gsap.to(l.querySelector('svg'),{y:-6-i%3*3,rotation:i%2?.8:-.8,duration:2.6+i*.3,yoyo:true,repeat:-1,ease:'sine.inOut'}))
   // Mouse: cada capa se desplaza según su lugar en la pila (2.5D).
   const movers=layers.map((l,i)=>({x:gsap.quickTo(l.querySelector('[data-art]'),'x',{duration:.9}),d:(i-3)*7}))
   const point=(e:PointerEvent)=>{if(e.pointerType!=='mouse')return;const nx=e.clientX/innerWidth-.5;for(const m of movers)m.x(nx*m.d)}
   stage.addEventListener('pointermove',point)
   return ()=>{idle.forEach(t=>t.kill());stage.removeEventListener('pointermove',point);ScrollTrigger.removeEventListener('refreshInit',layout);delete stage.dataset.motion}
  })
  return ()=>media.revert()
 },[])

 return <section ref={root} className="el" id="capas" data-dark aria-label="Las capas del ojo y los servicios de Retilens">
  <div className="el-glow" aria-hidden/>
  <Dust count={45}/>
  <div className="el-intro" data-intro><small>Capa por capa</small><h2>Así cuidamos<br/><em>cada parte de tu ojo.</em></h2></div>
  <div className="el-cam" data-cam><div className="el-stack" data-stack>
   {LAYERS.map((layer,i)=><div key={layer.id} className="el-layer" data-layer data-side={i%2?'right':'left'}>
    <div className="el-art" data-art aria-hidden>{layer.art(iris)}</div>
    <div className="el-label" data-label><span>{layer.name}</span><a href="#cita">{layer.service}</a></div>
   </div>)}
  </div></div>
 </section>
}

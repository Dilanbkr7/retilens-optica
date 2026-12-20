'use client'
import {useEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Dust from './Dust'

/*
 Sección 1 · "El ojo del búho".
 El logo completo se expande desde el ojo del búho; la cámara se mete en ese ojo
 y el iris del búho cae exactamente sobre el ojo de la paciente durante el examen
 con luz azul (corte por coincidencia). La foto se abre en círculo desde ahí y
 queda en 2.5D: fondo, equipo en primer plano y brillo del ojo a distinta profundidad.
*/

// Coordenadas medidas en las imágenes originales (ver scripts/hero-assets.py).
const OWL={size:1254,eyeX:402,eyeY:621,iris:93}
const LOGO={w:1536,h:1024,owlX:472,owlY:36,owlScale:.475}
const PHOTO={w:1600,h:900,eyeX:682,eyeY:376,iris:82}
// La foto empieza un poco más cerca y se asienta: el zoom continúa tras el corte.
const SETTLE=1.16
const LOGO_EYE={x:LOGO.owlX+OWL.eyeX*LOGO.owlScale,y:LOGO.owlY+OWL.eyeY*LOGO.owlScale}

type Geometry={
 w:number,h:number,compact:boolean
 logo:{x:number,y:number,s:number}
 owl0:{x:number,y:number,s:number}
 photo:{x:number,y:number,k:number}
 eye:{x:number,y:number,r:number}
}

function measure(stage:HTMLElement):Geometry{
 const w=stage.clientWidth,h=stage.clientHeight
 const compact=w<800||w/h<.9
 // Logo completo centrado.
 const lw=Math.min(w*(compact?.92:.6),h*(compact?.62:.72)*LOGO.w/LOGO.h)
 const ls=lw/LOGO.w
 const logo={x:(w-lw)/2,y:h*(compact?.44:.47)-LOGO.h*ls/2,s:ls}
 const os=LOGO.owlScale*ls
 const owl0={x:logo.x+LOGO.owlX*ls,y:logo.y+LOGO.owlY*ls,s:os}
 // Foto a pantalla completa con el ojo en un punto fijo de la composición.
 const k=Math.max(w/PHOTO.w,h/PHOTO.h)*1.06
 const want={x:w*(compact?.5:.37),y:h*(compact?.34:.46)}
 const clamp=(v:number,min:number)=>Math.min(0,Math.max(min,v))
 const px=clamp(want.x-PHOTO.eyeX*k,w-PHOTO.w*k),py=clamp(want.y-PHOTO.eyeY*k,h-PHOTO.h*k)
 const eye={x:px+PHOTO.eyeX*k,y:py+PHOTO.eyeY*k,r:PHOTO.iris*k}
 return {w,h,compact,logo,owl0,photo:{x:px,y:py,k},eye}
}

export default function HeroLens({chat}:{chat:string}){
 const root=useRef<HTMLElement>(null)

 useEffect(()=>{
  const stage=root.current!
  gsap.registerPlugin(ScrollTrigger)
  const $=(s:string)=>stage.querySelector<HTMLElement>(s)!
  const $$=(s:string)=>Array.from(stage.querySelectorAll<HTMLElement>(s))
  const owl=$('[data-owl]'),logo=$('[data-logo]'),photo=$('[data-photo]'),lens=$('[data-lens]')
  let g=measure(stage)

  // Posiciona en píxeles todo lo que depende del tamaño de la pantalla.
  function layout(){
   g=measure(stage)
   gsap.set(logo,{transformOrigin:'0 0'})
   gsap.set(photo,{x:g.photo.x,y:g.photo.y,width:PHOTO.w*g.photo.k,height:PHOTO.h*g.photo.k})
   stage.style.setProperty('--eye-x',g.eye.x+'px')
   stage.style.setProperty('--eye-y',g.eye.y+'px')
   stage.style.setProperty('--eye-r',g.eye.r+'px')
   stage.style.setProperty('--lens-x',(g.eye.x-g.photo.x)+'px')
   stage.style.setProperty('--lens-y',(g.eye.y-g.photo.y)+'px')
   // El zoom de la foto se hace desde el ojo, así el ojo nunca se mueve.
   gsap.set(lens,{transformOrigin:`${g.eye.x-g.photo.x}px ${g.eye.y-g.photo.y}px`})
   placeOwl()
  }

  // El búho viaja por su ojo: escala exponencial (se siente como un zoom real)
  // y el ojo va en línea recta desde el logo hasta el ojo de la paciente.
  const dive={t:0}
  function placeOwl(){
   const s1=g.eye.r*SETTLE/OWL.iris
   const t=dive.t
   const s=g.owl0.s*Math.pow(s1/g.owl0.s,t)
   const ex0=g.owl0.x+OWL.eyeX*g.owl0.s,ey0=g.owl0.y+OWL.eyeY*g.owl0.s
   const ex=ex0+(g.eye.x-ex0)*t,ey=ey0+(g.eye.y-ey0)*t
   gsap.set(owl,{x:ex-OWL.eyeX*s,y:ey-OWL.eyeY*s,scale:s,transformOrigin:'0 0'})
   // El logo completo crece junto con el búho, anclado en el mismo ojo: se expande y se disuelve.
   const ls=g.logo.s*s/g.owl0.s
   gsap.set(logo,{x:ex-LOGO_EYE.x*ls,y:ey-LOGO_EYE.y*ls,scale:ls})
  }

  layout()
  stage.dataset.ready='true'
  // Entrada: el logo aparece desde la luz.
  const intro=gsap.from([logo,owl],{autoAlpha:0,duration:1.2,ease:'power2.out'})
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   stage.dataset.motion='on'
   const iris={r:0}
   const openIris=()=>photo.style.clipPath=iris.r<=0?'circle(0px at 0 0)':iris.r>=1e4?'none'
    :`circle(${iris.r}px at ${g.eye.x-g.photo.x}px ${g.eye.y-g.photo.y}px)`
   openIris()
   const reach=()=>Math.hypot(Math.max(g.eye.x,g.w-g.eye.x),Math.max(g.eye.y,g.h-g.eye.y))*1.05

   const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
    trigger:stage,start:'top top',end:()=>'+='+Math.round(g.h*2.2),pin:true,scrub:.9,
    invalidateOnRefresh:true,onRefresh:layout,
    snap:{snapTo:'labelsDirectional',inertia:false,duration:{min:.5,max:1.4},delay:.04,ease:'power2.inOut'}
   }})
   tl.addLabel('logo',0)
    .to($$('[data-intro]'),{autoAlpha:0,y:-24,duration:.12,stagger:.02,ease:'power1.in'},0)
    .to($('[data-cue]'),{autoAlpha:0,duration:.08},0)
    // El logo se expande desde el ojo del búho y se disuelve.
    .to(logo,{autoAlpha:0,duration:.2,ease:'power1.in'},.12)
    .to($('[data-halo]'),{scale:3.4,autoAlpha:0,duration:.4,ease:'power2.in'},.04)
    .to($$('[data-ring]'),{scale:i=>2.4+i*.9,autoAlpha:0,duration:.42,stagger:.03,ease:'power2.in'},.06)
    // Zoom hacia el ojo del búho.
    .to(dive,{t:1,duration:.46,ease:'power2.inOut',onUpdate:placeOwl},.06)
    // Corte: el iris del búho ya está sobre el ojo de la paciente.
    .set(iris,{r:()=>g.eye.r*SETTLE,onUpdate:openIris},.5)
    .fromTo(lens,{scale:SETTLE},{scale:1,duration:.4,ease:'power3.out'},.5)
    .to(owl,{autoAlpha:0,duration:.08,ease:'none'},.5)
    .fromTo($('[data-flash]'),{autoAlpha:0,scale:.4},{autoAlpha:1,scale:1,duration:.05,ease:'power2.out'},.5)
    .to($('[data-flash]'),{autoAlpha:0,scale:2.2,duration:.22,ease:'power2.out'},.55)
    .to(iris,{r:()=>reach(),duration:.28,ease:'power2.in',onUpdate:openIris},.52)
    .set(iris,{r:1e5,onUpdate:openIris},.81)
    // 2.5D: el equipo (primer plano) viaja más que el fondo.
    .fromTo($('[data-near]'),{xPercent:-7,yPercent:3,scale:1.08},{xPercent:0,yPercent:0,scale:1,duration:.42,ease:'power3.out'},.5)
    .fromTo($('[data-glow]'),{autoAlpha:0},{autoAlpha:1,duration:.2},.62)
    .fromTo($('[data-scrim]'),{autoAlpha:0},{autoAlpha:1,duration:.24},.62)
    // Texto final.
    .fromTo($$('[data-reveal]'),{autoAlpha:0,y:34},{autoAlpha:1,y:0,duration:.18,stagger:.035,ease:'power3.out'},.72)
    .fromTo($$('[data-line] > span'),{autoAlpha:0,yPercent:110,rotate:4},{autoAlpha:1,yPercent:0,rotate:0,duration:.22,stagger:.04,ease:'expo.out'},.74)
    .addLabel('examen',1)

   // Mouse: cada capa se mueve según su profundidad.
   const layers=[['[data-far]',6],['[data-near]',26],['[data-glow]',12],['[data-copy]',-8]] as const
   const movers=layers.map(([s,d])=>{const el=$(s).parentElement!;return {x:gsap.quickTo(el,'x',{duration:.8}),y:gsap.quickTo(el,'y',{duration:.8}),d}})
   function point(e:PointerEvent){
    if(e.pointerType!=='mouse')return
    const nx=e.clientX/g.w-.5,ny=e.clientY/g.h-.5
    for(const m of movers){m.x(nx*m.d);m.y(ny*m.d)}
   }
   stage.addEventListener('pointermove',point)
   return ()=>{stage.removeEventListener('pointermove',point);delete stage.dataset.motion;photo.style.clipPath=''}
  })
  const onResize=()=>{if(!stage.dataset.motion)layout()}
  window.addEventListener('resize',onResize)
  return ()=>{intro.kill();media.revert();window.removeEventListener('resize',onResize)}
 },[])

 return <section ref={root} className="hx" id="examen" data-dark aria-label="Retilens Óptica: contactología especializada">
  <div className="hx-sky" aria-hidden/>
  <Dust/>
  {/* Foto del examen en capas */}
  <div className="hx-photo" data-photo aria-hidden><div className="hx-lens" data-lens>
   <div className="hx-shift"><img data-far className="hx-far" src="/hero/examen-1600.webp" srcSet="/hero/examen-960.webp 960w, /hero/examen-1600.webp 1600w" sizes="max(100vw, 178svh)" alt=""/></div>
   <div className="hx-shift"><div data-glow className="hx-glow"/></div>
   <div className="hx-shift"><img data-near className="hx-near" src="/hero/equipo-1600.webp" srcSet="/hero/equipo-960.webp 960w, /hero/equipo-1600.webp 1600w" sizes="max(100vw, 178svh)" alt=""/></div>
  </div></div>
  <div className="hx-scrim" data-scrim aria-hidden/>
  <div className="hx-flash" data-flash aria-hidden/>
  {/* Logo y búho */}
  <div className="hx-rings" aria-hidden>{[0,1,2].map(i=><i key={i} data-ring/>)}</div>
  <div className="hx-halo" data-halo aria-hidden/>
  <img className="hx-logo" data-logo src="/hero/logo-1536.webp" srcSet="/hero/logo-768.webp 768w, /hero/logo-1536.webp 1536w" sizes="(max-width: 800px) 92vw, 60vw" alt="Retilens Óptica" fetchPriority="high"/>
  <img className="hx-owl" data-owl src="/hero/buho-1254.webp" alt="" aria-hidden/>
  <p className="hx-intro" data-intro><span className="dot"/> Óptica y contactología en Quito</p>
  <div className="hx-cue" data-cue aria-hidden><span/>Desliza</div>
  {/* Texto final */}
  <div className="hx-copy"><div data-copy>
   <small data-reveal><span className="dot"/> Contactología especializada</small>
   <h1><span data-line><span>Lentes de contacto</span></span><span data-line><span><em>a tu medida.</em></span></span></h1>
   <p data-reveal>Desde la primera prueba hasta que puedas colocarte los lentes con confianza. Te acompañamos en cada paso en nuestra óptica en Quito.</p>
   <div className="links" data-reveal><a className="btn" href={chat}>Cita por WhatsApp <svg aria-hidden width="21" height="21" viewBox="0 0 24 24" fill="none" style={{transform:'rotate(-45deg)'}}><path stroke="currentColor" strokeWidth="1.8" d="M3 12h17m-7-7 7 7-7 7"/></svg></a><a className="more" href="#mundos">Ver servicios ↓</a></div>
  </div></div>
 </section>
}

'use client'
import {useEffect,useRef,type RefObject} from 'react'
import gsap from 'gsap'
import type {Scene} from './scrollStory'
import WaIcon from './WaIcon'

/*
 Escena 1 del hero · El ojo.
 Un ojo en macro (dibujado por código y guardado como imagen), limpio. Con un gesto la pupila se dilata
 y la cámara entra en ella; de esa oscuridad sale la escena 2 (las capas).
*/
/*
 El ojo ya viene renderizado en una imagen (scripts/render-hero.cjs): el
 navegador no dibuja nada al cargar. Aquí solo están sus medidas para ubicar la
 pupila animada. cx, cy: centro del ojo (fracción); R: radio del iris en px de la imagen.
*/
const EYES={
 desktop:{src:'/hero/ojo-escritorio.webp',w:2400,h:1500,cx:.5,cy:.5,R:660},
 mobile:{src:'/hero/ojo-celular.webp',w:1200,h:2100,cx:.5,cy:.42,R:552},
}
const MOBILE='(max-width: 799px)'

/** Centro y radio del iris en pantalla para una imagen con object-fit: cover. */
function geometry(w:number,h:number){
 const e=matchMedia(MOBILE).matches?EYES.mobile:EYES.desktop
 const s=Math.max(w/e.w,h/e.h)
 return {cx:w*e.cx,cy:h*e.cy,R:e.R*s}
}

export default function EyeMacro({chat,scene}:{chat:string,scene:RefObject<Scene|null>}){
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const stage=root.current!,img=stage.querySelector('img')!
  const $=(s:string)=>stage.querySelector<HTMLElement>(s)!,$$=(s:string)=>Array.from(stage.querySelectorAll<HTMLElement>(s))
  const pupil=$('[data-pupil]'),eye=$('[data-eye]')
  let w=0,h=0
  function layout(){
   const W=img.clientWidth,H=img.clientHeight
   if(!W||!H||(W===w&&H===h))return
   w=W;h=H
   const g=geometry(w,h),size=g.R*2*.27*1.08
   gsap.set(pupil,{left:g.cx-size/2,top:g.cy-size/2,width:size,height:size})
   gsap.set(eye,{transformOrigin:`${g.cx}px ${g.cy}px`})
  }
  layout()
  // La pupila se recoloca cuando cambia el tamaño real de la imagen.
  let queued=0
  const ro=new ResizeObserver(()=>{cancelAnimationFrame(queued);queued=requestAnimationFrame(layout)})
  ro.observe(img)
  scene.current={layout,build(tl,at){
   // La cámara se acerca poco (escalas grandes revientan la memoria de la GPU y el
   // ojo vuelve pintado a pedazos al subir); la pupila crece hasta tapar la pantalla.
   const EYE_ZOOM=3
   const cover=()=>Math.hypot(w,h)*1.15/(geometry(w,h).R*2*.27*1.08)/EYE_ZOOM
   tl.to($$('[data-copy] > *'),{autoAlpha:0,y:-40,duration:.2,stagger:.025,ease:'power2.in'},at)
    .to($('[data-cue]'),{autoAlpha:0,duration:.1},at)
    // La pupila se dilata y la cámara entra en ella.
    .fromTo(pupil,{autoAlpha:0},{autoAlpha:1,duration:.06,ease:'none'},at+.02)
    .to(pupil,{scale:1.7,duration:.3,ease:'power2.out'},at+.03)
    .to(eye,{scale:EYE_ZOOM,duration:.6,ease:'power3.in'},at+.18)
    .to(pupil,{scale:cover,duration:.5,ease:'power3.in'},at+.18)
    .to(stage,{autoAlpha:0,duration:.12,ease:'none'},at+.72)
   // Mouse: el ojo apenas sigue al puntero.
   const look={x:gsap.quickTo($('[data-look]'),'x',{duration:.9}),y:gsap.quickTo($('[data-look]'),'y',{duration:.9})}
   const point=(e:PointerEvent)=>{if(e.pointerType!=='mouse')return;look.x((e.clientX/w-.5)*-10);look.y((e.clientY/h-.5)*-10)}
   addEventListener('pointermove',point)
   return ()=>removeEventListener('pointermove',point)
  }}
  return ()=>{scene.current=null;cancelAnimationFrame(queued);ro.disconnect()}
 },[scene])

 return <div ref={root} className="em" aria-label="Retilens Óptica">
  <div className="em-eye" data-eye aria-hidden><div className="em-look" data-look>
   <picture><source media={MOBILE} srcSet={EYES.mobile.src} width={EYES.mobile.w} height={EYES.mobile.h}/><img src={EYES.desktop.src} width={EYES.desktop.w} height={EYES.desktop.h} alt="" fetchPriority="high" decoding="async"/></picture>
   <div className="em-pupil" data-pupil/></div></div>
  <div className="em-shade" aria-hidden/>
  <div className="em-copy" data-copy>
   <small><span className="dot"/> Retilens Óptica · Quito</small>
   <h1>Tus ojos,<br/><em>en primer plano.</em></h1>
   <p>Contactología, examen visual y óptica en Quito.</p>
   <div className="links"><a className="btn wa" href={chat}><WaIcon/>Cita por WhatsApp</a></div>
  </div>
  <div className="em-cue" data-cue aria-hidden><span/>Baja y descubre</div>
 </div>
}

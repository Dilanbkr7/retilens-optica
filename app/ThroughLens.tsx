'use client'
import {useEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

/*
 Cita · A través del lente (sin fijar el scroll).
 Una cartilla de lectura desenfocada. Mientras la sección entra, unas gafas
 suben y, dentro de sus lunas, todo se ve nítido. Al lado, la cita por WhatsApp.
*/
const ROWS=['E','F P','T O Z','L P E D','R E T I L E N S','Ó P T I C A · Q U I T O','C O N T A C T O L O G Í A']

function Chart(){
 return <div className="tl-chart">{ROWS.map((row,i)=><b key={row} style={{fontSize:`calc(var(--u) * ${[12,9,7,5.5,4.2,3,2.3][i]})`}}>{row}</b>)}</div>
}

// Lunas de las gafas, en el sistema de coordenadas del SVG (1000 x 360).
const LENSES=[{x:70,y:70,w:370,h:240,r:70},{x:560,y:70,w:370,h:240,r:70}]

export default function ThroughLens({chat}:{chat:string}){
 const root=useRef<HTMLElement>(null)
 useEffect(()=>{
  const stage=root.current!
  const $=(s:string)=>stage.querySelector<HTMLElement>(s)!,$$=(s:string)=>Array.from(stage.querySelectorAll<HTMLElement>(s))
  const glasses=$('[data-glasses]'),windows=$$('[data-window]')
  // Cada luna muestra una copia nítida de la cartilla, alineada con la de atrás.
  function sync(){
   const host=stage.getBoundingClientRect()
   for(const win of windows){
    const r=win.getBoundingClientRect(),inner=win.firstElementChild as HTMLElement
    const sx=r.width/win.offsetWidth||1
    inner.style.transform=`scale(${1/sx}) translate(${(host.left-r.left)}px, ${(host.top-r.top)}px)`
    inner.style.transformOrigin=`${0}px ${0}px`
    inner.style.width=host.width+'px';inner.style.height=host.height+'px'
   }
  }
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   stage.dataset.motion='on'
   gsap.registerPlugin(ScrollTrigger)
   const mobile=()=>innerWidth<800
   // Las gafas llegan a su sitio cuando la sección queda centrada.
   const tl=gsap.timeline({scrollTrigger:{trigger:stage,start:'top bottom',end:'center center',scrub:.8,invalidateOnRefresh:true}})
   tl.fromTo(glasses,{yPercent:150,y:0,xPercent:0,scale:.8,rotation:-6},{yPercent:()=>mobile()?-30:-6,y:()=>innerHeight*(mobile()?.2:.16),xPercent:()=>mobile()?0:-30,scale:()=>mobile()?.92:.66,rotation:0,ease:'power2.out'})
    .to($('[data-blur-hint]'),{autoAlpha:0,duration:.2},.75)
   // Los objetos flotan a distinta velocidad mientras la sección pasa (parallax).
   const drift=gsap.to($$('[data-float]'),{yPercent:i=>-60-i*35,rotation:i=>(i%2?1:-1)*(12+i*4),ease:'none',scrollTrigger:{trigger:stage,start:'top bottom',end:'bottom top',scrub:true}})
   tl.eventCallback('onUpdate',sync)
   const tick=()=>sync();gsap.ticker.add(tick)
   const movers=$$('[data-float]').map((el,i)=>({x:gsap.quickTo(el,'x',{duration:1}),y:gsap.quickTo(el,'y',{duration:1}),d:18+i*10}))
   const g={x:gsap.quickTo($('[data-tilt]'),'x',{duration:1}),y:gsap.quickTo($('[data-tilt]'),'y',{duration:1})}
   const point=(e:PointerEvent)=>{if(e.pointerType!=='mouse')return;const nx=e.clientX/innerWidth-.5,ny=e.clientY/innerHeight-.5;for(const m of movers){m.x(nx*m.d);m.y(ny*m.d)};g.x(nx*-16);g.y(ny*-10)}
   stage.addEventListener('pointermove',point)
   return ()=>{drift.scrollTrigger?.kill();gsap.ticker.remove(tick);stage.removeEventListener('pointermove',point);delete stage.dataset.motion}
  })
  sync()
  addEventListener('resize',sync)
  ScrollTrigger.addEventListener('refresh',sync)
  return ()=>{media.revert();removeEventListener('resize',sync);ScrollTrigger.removeEventListener('refresh',sync)}
 },[])

 return <section ref={root} className="tl" id="cita" aria-label="Agenda tu cita en Retilens">
  <div className="tl-paper" aria-hidden/>
  <div className="tl-blur" aria-hidden><Chart/></div>
  <p className="tl-hint" data-blur-hint aria-hidden>Sin graduación</p>
  <div className="tl-floats" aria-hidden>
   <div className="tl-float tl-contact" data-float/>
   <div className="tl-float tl-photo" data-float><img src="/mesa.webp" alt="" loading="lazy" decoding="async"/></div>
   <div className="tl-float tl-case" data-float><i/><i/></div>
   <div className="tl-float tl-photo tl-photo-2" data-float><img src="/hero/examen-960.webp" alt="" loading="lazy" decoding="async"/></div>
  </div>
  <div className="tl-glasses" data-glasses aria-hidden><div className="tl-tilt" data-tilt>
   {LENSES.map((l,i)=><div key={i} className="tl-window" data-window style={{left:l.x/10+'%',top:l.y/3.6+'%',width:l.w/10+'%',height:l.h/3.6+'%',borderRadius:`${l.r/l.w*100}% / ${l.r/l.h*100}%`}}><div className="tl-sharp"><Chart/></div></div>)}
   <svg className="tl-frame" viewBox="0 0 1000 360">
    <defs><linearGradient id="fr-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a3f47"/><stop offset=".18" stopColor="#0b0d10"/><stop offset="1" stopColor="#000"/></linearGradient></defs>
    {LENSES.map((l,i)=><rect key={i} x={l.x} y={l.y} width={l.w} height={l.h} rx={l.r} fill="none" stroke="url(#fr-g)" strokeWidth="34"/>)}
    {LENSES.map((l,i)=><rect key={'h'+i} x={l.x+8} y={l.y-10} width={l.w-16} height={l.h} rx={l.r} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="3" strokeDasharray={`${l.w*.6} ${l.w*4}`}/>)}
    <path d="M440 150 Q500 112 560 150" fill="none" stroke="url(#fr-g)" strokeWidth="30" strokeLinecap="round"/>
    <path d="M52 110 L0 96 M948 110 L1000 96" stroke="#0b0d10" strokeWidth="26" strokeLinecap="round"/>
   </svg>
  </div></div>
  <div className="tl-cta" data-cta>
   <small><span className="dot"/> Agenda tu cita</small>
   <h2>Ve el mundo<br/><em>con nitidez.</em></h2>
   <p>Av. del Maestro y Río Putumayo, esquina. Frente a Teventas. Aceptamos tarjetas de crédito y débito.</p>
   <div className="links"><a className="btn" href={chat}>Cita por WhatsApp</a><a className="more" href="tel:+593997053656">099 705 3656</a><a className="more" href="https://www.google.com/maps/search/?api=1&query=Av.+del+Maestro+y+R%C3%ADo+Putumayo+Quito+Ecuador">Ver en Maps</a></div>
  </div>
 </section>
}

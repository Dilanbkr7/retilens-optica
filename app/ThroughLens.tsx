'use client'
import {useEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import WaIcon from './WaIcon'

/*
 Cita · A través del lente (sin fijar el scroll).
 Una cartilla de lectura desenfocada. Mientras la sección entra, unas gafas
 suben y luego recorren solas la cartilla: dentro de sus lunas todo se ve
 nítido. Al lado (abajo en celular), la cita por WhatsApp.
*/
const ROWS=['E','F P','T O Z','L P E D','R E T I L E N S','Ó P T I C A · Q U I T O','C O N T A C T O L O G Í A']

function Chart(){
 return <div className="tl-chart">{ROWS.map((row,i)=><b key={row} style={{fontSize:`calc(var(--u) * ${[9,7.5,6,5,4.2,3.2,2.5][i]})`}}>{row}</b>)}</div>
}

// Lunas de las gafas, en el sistema de coordenadas del SVG (1000 x 360).
// Lentes de medida: lunas transparentes, ovaladas, con aro metálico fino.
const LENSES=[{x:90,y:66,w:350,h:236,r:112},{x:560,y:66,w:350,h:236,r:112}]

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
   // Las gafas llegan a su sitio cuando la sección queda centrada: sobre la cartilla.
   // Centro de la zona libre: a la izquierda de la tarjeta (desktop) o sobre ella (celular).
   const ctaBox=$('[data-cta]')
   const homeX=()=>mobile()?0:ctaBox.offsetLeft/2-stage.clientWidth/2
   const homeY=()=>mobile()?(72+ctaBox.offsetTop)/2-(glasses.offsetTop+glasses.offsetHeight/2):0
   const tl=gsap.timeline({scrollTrigger:{trigger:stage,start:'top bottom',end:'center center',scrub:.8,invalidateOnRefresh:true}})
   tl.fromTo(glasses,{yPercent:150,x:0,y:0,scale:.8,rotation:-6},{yPercent:0,x:homeX,y:homeY,scale:()=>mobile()?.86:.6,rotation:0,ease:'power2.out'})
    .to($('[data-blur-hint]'),{autoAlpha:0,duration:.2},.75)
   // Ya en su sitio, las gafas recorren solas la cartilla: fila por fila, lo
   // que queda dentro de las lunas se ve nítido.
   const wander=$('[data-wander]'),frame=$('.tl-frame'),cta=$('[data-cta]')
   const rows=$$('.tl-blur .tl-chart b')
   let step=0,live=false,next:gsap.core.Tween|gsap.core.Tween[]|null=null
   function go(){
    if(!live)return
    const ctaR=cta.getBoundingClientRect(),g=frame.getBoundingClientRect()
    // Zona libre: toda la cartilla menos la tarjeta de la cita (y su margen).
    const left=8,top=72
    const right=mobile()?innerWidth-8:ctaR.left-28
    const bottom=mobile()?ctaR.top-18:innerHeight-12
    const usable=rows.filter(r=>{const b=r.getBoundingClientRect();return b.bottom<bottom&&b.top>top})
    if(!usable.length)return
    const row=usable[Math.floor(Math.random()*usable.length)],side=step%2?1:-1
    step++
    const rr=row.getBoundingClientRect()
    // Una fila al azar cae en una luna; además se mueve a lo ancho de la cartilla.
    const spread=(Math.random()-.5)*Math.min(rr.width*.8,(right-left)*.35)
    let tx=rr.left+rr.width/2+spread-(g.left+g.width/2)-side*g.width*.25
    let ty=rr.top+rr.height/2-(g.top+g.height*.52)
    tx=Math.min(Math.max(tx,left-g.left),right-g.right)
    ty=Math.min(Math.max(ty,top-g.top),bottom-g.bottom)
    next=gsap.to(wander,{x:`+=${tx}`,y:`+=${ty}`,rotation:side*(2+Math.random()*2.5),scale:.96+Math.random()*.08,duration:1.05,ease:'power2.inOut',onComplete:()=>{next=gsap.delayedCall(.35,go) as unknown as gsap.core.Tween}})
   }
   const stop=()=>{live=false;if(next&&!Array.isArray(next))next.kill();next=null;gsap.to(wander,{x:0,y:0,rotation:0,scale:1,duration:.6,ease:'power2.out'})}
   const auto=ScrollTrigger.create({trigger:stage,start:'center 62%',end:'bottom 30%',
    onToggle:self=>{if(self.isActive){if(!live){live=true;go()}}else stop()}})
   // Los objetos flotan a distinta velocidad mientras la sección pasa (parallax).
   const drift=gsap.to($$('[data-float]'),{yPercent:i=>-60-i*35,rotation:i=>(i%2?1:-1)*(12+i*4),ease:'none',scrollTrigger:{trigger:stage,start:'top bottom',end:'bottom top',scrub:true}})
   tl.eventCallback('onUpdate',sync)
   const tick=()=>sync();gsap.ticker.add(tick)
   const movers=$$('[data-float]').map((el,i)=>({x:gsap.quickTo(el,'x',{duration:1}),y:gsap.quickTo(el,'y',{duration:1}),d:18+i*10}))
   const g={x:gsap.quickTo($('[data-tilt]'),'x',{duration:1}),y:gsap.quickTo($('[data-tilt]'),'y',{duration:1})}
   const point=(e:PointerEvent)=>{if(e.pointerType!=='mouse')return;const nx=e.clientX/innerWidth-.5,ny=e.clientY/innerHeight-.5;for(const m of movers){m.x(nx*m.d);m.y(ny*m.d)};g.x(nx*-16);g.y(ny*-10)}
   stage.addEventListener('pointermove',point)
   return ()=>{auto.kill();stop();drift.scrollTrigger?.kill();gsap.ticker.remove(tick);stage.removeEventListener('pointermove',point);delete stage.dataset.motion}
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
  <div className="tl-glasses" data-glasses aria-hidden><div className="tl-wander" data-wander><div className="tl-tilt" data-tilt>
   {LENSES.map((l,i)=><div key={i} className="tl-window" data-window style={{left:l.x/10+'%',top:l.y/3.6+'%',width:l.w/10+'%',height:l.h/3.6+'%',borderRadius:`${l.r/l.w*100}% / ${l.r/l.h*100}%`}}><div className="tl-sharp"><Chart/></div><i className="tl-glare"/></div>)}
   <svg className="tl-frame" viewBox="0 0 1000 360">
    <defs>
     <linearGradient id="fr-m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f4f8fc"/><stop offset=".35" stopColor="#9aa7b8"/><stop offset=".6" stopColor="#e3e9f0"/><stop offset="1" stopColor="#6c7888"/></linearGradient>
     <radialGradient id="fr-pad" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#fff" stopOpacity=".8"/><stop offset="1" stopColor="#cfe6ff" stopOpacity=".25"/></radialGradient>
    </defs>
    {/* Aros metálicos finos */}
    {LENSES.map((l,i)=><rect key={i} x={l.x} y={l.y} width={l.w} height={l.h} rx={l.r} fill="none" stroke="url(#fr-m)" strokeWidth="9"/>)}
    {/* Brillo del metal arriba de cada aro */}
    {LENSES.map((l,i)=><path key={'h'+i} d={`M${l.x+l.r*.55} ${l.y+3} H${l.x+l.w-l.r*.55}`} stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" strokeLinecap="round"/>)}
    {/* Puente doble y bisagras */}
    <path d="M440 132 Q500 98 560 132" fill="none" stroke="url(#fr-m)" strokeWidth="8" strokeLinecap="round"/>
    <path d="M446 104 Q500 84 554 104" fill="none" stroke="url(#fr-m)" strokeWidth="5" strokeLinecap="round" opacity=".85"/>
    <path d="M90 118 L52 108 L8 100 M910 118 L948 108 L992 100" fill="none" stroke="url(#fr-m)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="80" y="106" width="18" height="22" rx="5" fill="url(#fr-m)"/><rect x="902" y="106" width="18" height="22" rx="5" fill="url(#fr-m)"/>
    {/* Plaquetas nasales transparentes */}
    <path d="M452 150 Q446 196 466 226" fill="none" stroke="url(#fr-m)" strokeWidth="4"/><path d="M548 150 Q554 196 534 226" fill="none" stroke="url(#fr-m)" strokeWidth="4"/>
    <ellipse cx="468" cy="232" rx="13" ry="20" fill="url(#fr-pad)" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5"/>
    <ellipse cx="532" cy="232" rx="13" ry="20" fill="url(#fr-pad)" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5"/>
   </svg>
  </div></div></div>
  <div className="tl-cta" data-cta>
   <small><span className="dot"/> Agenda tu cita</small>
   <h2>Ve el mundo<br/><em>con nitidez.</em></h2>
   <ul className="tl-info">
    <li><svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>Av. del Maestro y Río Putumayo, esquina. Frente a Teventas.</li>
    <li><svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg>Aceptamos tarjetas de crédito y débito.</li>
   </ul>
   <div className="links"><a className="btn wa" href={chat}><WaIcon/>Cita por WhatsApp</a><a className="more" href="tel:+593997053656"><svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>099 705 3656</a><a className="more" href="https://www.google.com/maps/search/?api=1&query=Av.+del+Maestro+y+R%C3%ADo+Putumayo+Quito+Ecuador">Ver en Maps ›</a></div>
  </div>
 </section>
}

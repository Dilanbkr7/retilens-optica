'use client'
import {useState,useEffect} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {services,origin,whatsapp} from './catalog'
import Hero from './Hero'
import Services from './Services'
import Consulta from './Consulta'
import ThroughLens from './ThroughLens'
import Guide from './Guide'
import Chatbot from './Chatbot'
import WaIcon from './WaIcon'
import Threads from './Threads'
import './immersive.css'

function Arrow({angle=0}){
 return <svg aria-hidden width="21" height="21" viewBox="0 0 24 24" fill="none" style={{transform:'rotate('+angle+'deg)'}}><path stroke="currentColor" strokeWidth="1.8" d="M3 12h17m-7-7 7 7-7 7"/></svg>
}
export default function Home(){
 const [topic,setTopic]=useState(''),[ref,setRef]=useState(''),[menu,toggle]=useState(false),[tone,setTone]=useState('dark')
 useEffect(()=>{
  setRef(origin(location.search))
  // Los enlaces de campaña (#esclerales, #miopia…) llevan a la tarjeta de ese servicio y preparan el mensaje.
  function sync(){
   const row=services.find(r=>r[0]===location.hash.slice(1))
   if(row){setTopic(row[1]);requestAnimationFrame(()=>document.getElementById('s-'+row[0])?.scrollIntoView({block:'center'}))}
   toggle(false)
  }
  sync()
  addEventListener('hashchange',sync)
  // El encabezado se vuelve transparente sobre las secciones oscuras (también mientras están fijadas).
  const darks=Array.from(document.querySelectorAll<HTMLElement>('[data-dark]'))
  let queued=0
  const retone=()=>{queued=0;setTone(darks.some(el=>{const r=el.getBoundingClientRect();return r.top<=60&&r.bottom>60})?'dark':'light')}
  const onScroll=()=>{if(!queued)queued=requestAnimationFrame(retone)}
  addEventListener('scroll',onScroll,{passive:true});retone()
  // Servicios y consulta: cada bloque se arma mientras bajas (ligado al scroll, sin fijar la pantalla).
  gsap.registerPlugin(ScrollTrigger)
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const scrub=(el:Element,from:gsap.TweenVars,to:gsap.TweenVars,start='top 96%',end='top 68%')=>gsap.fromTo(el,from,{...to,ease:'none',scrollTrigger:{trigger:el,start,end,scrub:.6}})
   document.querySelectorAll('[data-reveal]').forEach(el=>scrub(el,{autoAlpha:0,y:110,scale:.94,rotationX:-12,transformPerspective:900},{autoAlpha:1,y:0,scale:1,rotationX:0}))
   // El destello del borde de cada servicio se adelanta mientras bajas.
   document.querySelectorAll('.sv-card').forEach(el=>gsap.fromTo(el,{'--t':0},{'--t':1,ease:'none',scrollTrigger:{trigger:el,start:'top 100%',end:'bottom 0%',scrub:.6}}))
   // Tarjetas de servicio: suben suave y quedan visibles pronto.
   document.querySelectorAll('[data-rise]').forEach(el=>scrub(el,{autoAlpha:0,y:50},{autoAlpha:1,y:0},'top 100%','top 86%'))
   document.querySelectorAll('[data-wipe]').forEach(el=>{
    scrub(el,{clipPath:'inset(18% 22% 18% 22% round 40px)'},{clipPath:'inset(0% 0% 0% 0% round 22px)'},'top 98%','top 72%')
    const img=el.querySelector('img,svg');if(img)scrub(img,{scale:1.35},{scale:1},'top 98%','top 65%')
   })
   document.querySelectorAll('[data-num]').forEach(el=>scrub(el,{scale:0,rotation:-90},{scale:1,rotation:0},'top 92%','top 75%'))
  })
  return ()=>{removeEventListener('hashchange',sync);removeEventListener('scroll',onScroll);cancelAnimationFrame(queued);media.revert()}
 },[])
 const chat=whatsapp(ref,ref?topic:'')
 return <>
 <header data-tone={menu?'light':tone}><a className="brand" href="#inicio" onClick={()=>toggle(false)}><img src="/hero/buho-192.webp" alt="" width="46" height="46"/>Retilens <i>Óptica</i></a>
 <nav className={menu?'open':''} onClick={()=>toggle(false)}><a href="#servicios">Servicios</a><a href="#consulta">En consulta</a><a href="#cita">Ubicación</a></nav>
 <a className="btn top wa" href={chat}><WaIcon/>Pedir cita</a>
 <button className="menu" aria-expanded={menu} aria-label="Menú" onClick={()=>toggle(!menu)}>{menu?'×':'☰'}</button></header>
 <main>
  <Hero chat={chat}/>
  {/* Todo lo que sigue al ojo va sobre hilos de luz que ondulan despacio. */}
  <div className="aurora" data-dark>
   <div className="aurora-bg" aria-hidden>
    <Threads color="#1f4fd8" accentColor="#00c8ff" lineCount={90} thickness={0.6} softness={1.3} amplitude={1.7}
     distance={0.4} waves={1.05} speed={0.6} split={0.04} fray={0.5} angle={25} taper={0.85} brightness={1.4}
     parting={0} enableMouseInteraction fade={0} opacity={0.9}/>
   </div>
   <Services refCode={ref} active={topic}/>
   <Consulta/>
   <ThroughLens chat={chat}/>
   <footer>Retilens Óptica · Quito <a href="#inicio">Volver arriba <Arrow angle={-90}/></a></footer>
  </div>
 </main>
 <Guide/>
 <Chatbot refCode={ref}/></>
}

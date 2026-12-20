'use client'
import {useState,useEffect} from 'react'
import {services,origin,whatsapp} from './catalog'
import EyeMacro from './EyeMacro'
import EyeLayers from './EyeLayers'
import Services from './Services'
import Consulta from './Consulta'
import ThroughLens from './ThroughLens'
import Guide from './Guide'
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
  // Servicios y consulta: cada bloque aparece al entrar en pantalla, sin fijar el scroll.
  const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){(e.target as HTMLElement).dataset.in='';io.unobserve(e.target)}},{rootMargin:'0px 0px -10% 0px'})
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.reveal='';document.querySelectorAll('[data-reveal]').forEach(el=>io.observe(el))}
  return ()=>{removeEventListener('hashchange',sync);removeEventListener('scroll',onScroll);cancelAnimationFrame(queued);io.disconnect();delete document.documentElement.dataset.reveal}
 },[])
 const chat=whatsapp(ref,ref?topic:'')
 return <>
 <header data-tone={menu?'light':tone}><a className="brand" href="#inicio" onClick={()=>toggle(false)}><img src="/hero/buho-640.webp" alt="" width="46" height="46"/>Retilens <i>Óptica</i></a>
 <nav className={menu?'open':''} onClick={()=>toggle(false)}><a href="#servicios">Servicios</a><a href="#consulta">En consulta</a><a href="#cita">Ubicación</a></nav>
 <a className="btn top" href={chat}>Pedir cita <Arrow angle={-45}/></a>
 <button className="menu" aria-expanded={menu} aria-label="Menú" onClick={()=>toggle(!menu)}>{menu?'×':'☰'}</button></header>
 <main>
  <EyeMacro chat={chat}/>
  <EyeLayers/>
  <Services refCode={ref} active={topic}/>
  <Consulta/>
  <ThroughLens chat={chat}/>
 </main>
 <Guide/>
 <footer>Retilens Óptica · Quito <a href="#inicio">Volver arriba <Arrow angle={-90}/></a></footer></>
}

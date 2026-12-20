'use client'
import {useState,useEffect} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {services,photos,origin,whatsapp} from './catalog'
import HeroLens from './HeroLens'
import ServiceDepth from './ServiceDepth'
import './immersive.css'

function Arrow({angle=0}){
 return <svg aria-hidden width="21" height="21" viewBox="0 0 24 24" fill="none" style={{transform:'rotate('+angle+'deg)'}}><path stroke="currentColor" strokeWidth="1.8" d="M3 12h17m-7-7 7 7-7 7"/></svg>
}
export default function Home(){
 const [index,select]=useState(0),[ref,setRef]=useState(''),[menu,toggle]=useState(false),[tone,setTone]=useState('dark')
 const service=services[index]
 useEffect(()=>{
  setRef(origin(location.search))
  function sync(){
   const id=location.hash.slice(1)
   const n=services.findIndex(row=>row[0]===id)
   if(n>=0){
    select(n)
    requestAnimationFrame(()=>document.getElementById('servicios')?.scrollIntoView())
   }
   toggle(false)
  }
  sync()
  window.addEventListener('hashchange',sync)
  gsap.registerPlugin(ScrollTrigger)
  const m=gsap.matchMedia()
  m.add('(prefers-reduced-motion: no-preference)',()=>{
   gsap.fromTo('.focus img',{scale:1.16,yPercent:-5},{scale:1.16,yPercent:5,ease:'none',scrollTrigger:{trigger:'.focus',start:'top bottom',end:'bottom top',scrub:true}})
  })
  // El encabezado se vuelve transparente sobre las secciones oscuras (también mientras están fijadas).
  const darks=Array.from(document.querySelectorAll<HTMLElement>('[data-dark]'))
  let queued=0
  const retone=()=>{queued=0;setTone(darks.some(el=>{const r=el.getBoundingClientRect();return r.top<=60&&r.bottom>60})?'dark':'light')}
  const onScroll=()=>{if(!queued)queued=requestAnimationFrame(retone)}
  addEventListener('scroll',onScroll,{passive:true});retone()
  requestAnimationFrame(()=>ScrollTrigger.refresh())
  return ()=>{window.removeEventListener('hashchange',sync);m.revert();removeEventListener('scroll',onScroll);cancelAnimationFrame(queued)}
 },[])
 function choose(n:number){
  select(n)
  history.replaceState(null,'',location.pathname+location.search+'#'+services[n][0])
 }
 const chat=whatsapp(ref,ref?service[1]:'')
 return <>
 <header data-tone={menu?'light':tone}><a className="brand" href="#inicio" onClick={()=>toggle(false)}><img src="/hero/buho-640.webp" alt="" width="46" height="46"/>Retilens <i>Óptica</i></a>
 <nav className={menu?'open':''} onClick={()=>toggle(false)}><a href="#mundos">Servicios</a><a href="#consulta">En consulta</a><a href="#ubicacion">Ubicación</a></nav>
 <a className="btn top" href={chat}>Pedir cita <Arrow angle={-45}/></a>
 <button className="menu" aria-expanded={menu} aria-label="Menú" onClick={()=>toggle(!menu)}>{menu?'×':'☰'}</button></header>
 <main id="inicio">
 <HeroLens chat={chat}/>
 <ServiceDepth/>
 <section id="servicios"><small>02 / Detalle</small><h2>¿Qué estás buscando?</h2>
 <div className="catalog"><select aria-label="Elegir servicio" value={index} onChange={e=>choose(Number(e.target.value))}>{services.map(([id,name],i)=><option key={id} value={i}>{name}</option>)}</select><div className="options">{services.map(([id,name],n)=><button key={id} aria-pressed={n===index} onClick={()=>choose(n)}>{name}</button>)}</div>
 <article aria-live="polite" key={index}><small>Retilens / {String(index+1).padStart(2,'0')}</small>
 <h3>{service[1]}</h3><p>{service[2]}</p>
 <a className="btn" href={whatsapp(ref,service[1])}>Consultar por WhatsApp <Arrow angle={-45}/></a>
 </article></div>
 </section>
 <section id="consulta"><small>03 / En consulta</small><h2>De la prueba a la práctica.</h2>
 <div className="steps">{[4,2,3].map((n,i)=><figure key={n}><div className="focus"><img loading="lazy" src={'/'+photos[n][0]+'.webp'} alt={photos[n][1]}/></div><figcaption><h3>{['Evaluación lagrimal','Preparación','Práctica guiada'][i]}</h3><p>{['Según tu caso, revisamos la superficie ocular y la película lagrimal.','Conoce el lente que vas a usar y resuelve tus dudas sobre su manejo.','Practica frente al espejo cómo colocar y retirar tus lentes de contacto.'][i]}</p></figcaption></figure>)}</div></section>
 <section id="ubicacion"><div><small>04 / Quito, Ecuador</small><h2>Visítanos en Retilens</h2><p>Av. del Maestro y Río Putumayo, esquina.<br/>Frente a Teventas.</p>
 <div className="links"><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Av.+del+Maestro+y+R%C3%ADo+Putumayo+Quito+Ecuador">Ver cruce en Maps <Arrow angle={-45}/></a><a className="more" href="tel:+593997053656">099 705 3656</a></div></div>
 <div className="info"><h3>Antes de venir</h3><p>Escríbenos para confirmar tu horario y el valor de la consulta. Aceptamos tarjetas de crédito y débito.</p><a className="more" href={chat}>Preguntar por horarios <Arrow angle={-45}/></a></div></section>
 </main><footer>Retilens Óptica · Quito <a href="#inicio">Volver arriba <Arrow angle={-90}/></a></footer></>
}

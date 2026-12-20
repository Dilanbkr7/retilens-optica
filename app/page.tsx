'use client'
import {useState,useEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {services,photos,origin,whatsapp} from './catalog'

function Arrow({angle=0}){
 return <svg aria-hidden width="21" height="21" viewBox="0 0 24 24" fill="none" style={{transform:'rotate('+angle+'deg)'}}><path stroke="currentColor" strokeWidth="1.8" d="M3 12h17m-7-7 7 7-7 7"/></svg>
}
export default function Home(){
 const [index,select]=useState(0),[picture,show]=useState(0),[ref,setRef]=useState(''),[menu,toggle]=useState(false)
 const start=useRef(0)
 const service=services[index]
 const move=(n:number)=>show(i=>(i+n+photos.length)%photos.length)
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
   const track={trigger:'.hero',start:'top top',end:'bottom top',scrub:.55}
   gsap.to('.depth',{yPercent:6,scale:1.12,ease:'none',scrollTrigger:track})
   gsap.to('.rings',{rotation:48,yPercent:-9,ease:'none',scrollTrigger:{...track}})
   gsap.to('.glint',{xPercent:65,yPercent:-70,ease:'none',scrollTrigger:{...track}})
   gsap.to('.copy',{y:30,ease:'none',scrollTrigger:{...track}})
   gsap.fromTo('.focus img',{scale:1.16,yPercent:-5},{scale:1.16,yPercent:5,ease:'none',scrollTrigger:{trigger:'.focus',start:'top bottom',end:'bottom top',scrub:true}})
   const box=document.querySelector<HTMLElement>('.portrait')!
   const x=gsap.quickTo('.float','x',{duration:.6}),y=gsap.quickTo('.float','y',{duration:.6})
   function point(e:PointerEvent){if(e.pointerType==='mouse'){const r=box.getBoundingClientRect();x(((e.clientX-r.x)/r.width-.5)*16);y(((e.clientY-r.y)/r.height-.5)*16)}}
   function reset(){x(0);y(0)}
   box.addEventListener('pointermove',point);box.addEventListener('pointerleave',reset)
   return ()=>{box.removeEventListener('pointermove',point);box.removeEventListener('pointerleave',reset)}
  })
  return ()=>{window.removeEventListener('hashchange',sync);m.revert()}
 },[])
 function choose(n:number){
  select(n)
  history.replaceState(null,'',location.pathname+location.search+'#'+services[n][0])
 }
 const chat=whatsapp(ref,ref?service[1]:'')
 return <>
 <header><a className="brand" href="#inicio" onClick={()=>toggle(false)}><img src="/buho.png" alt="" width="46" height="46"/>Retilens <i>Óptica</i></a>
 <nav className={menu?'open':''} onClick={()=>toggle(false)}><a href="#servicios">Servicios</a><a href="#consulta">En consulta</a><a href="#ubicacion">Ubicación</a></nav>
 <a className="btn top" href={chat}>Pedir cita <Arrow angle={-45}/></a>
 <button className="menu" aria-expanded={menu} aria-label="Menú" onClick={()=>toggle(!menu)}>{menu?'×':'☰'}</button></header>
 <main id="inicio">
 <section className="hero">
 <div className="copy"><small><span className="dot"/> Contactología especializada</small>
 <h1>Lentes de <br/>contacto <em>a <br/>tu medida.</em></h1>
 <p>Desde la primera prueba hasta que puedas colocarte los lentes con confianza. Te acompañamos en cada paso en nuestra óptica en Quito.</p>
 <div className="links"><a className="btn" href={chat}>Cita por WhatsApp <Arrow angle={-45}/></a><a className="more" href="#servicios">Ver servicios <Arrow angle={90}/></a></div>
 </div>
 <div className="portrait" onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{const d=start.current-e.changedTouches[0].clientX;if(Math.abs(d)>55)move(Math.sign(d))}}>
 <div className="rings"/><div className="window"><div className="depth"><div className="float">
 <img key={picture} src={'/'+photos[picture][0]+'.webp'} alt={photos[picture][1]} fetchPriority="high"/></div></div></div>
 <div className="glint"/><div className="controls"><button aria-label="Foto anterior" onClick={()=>move(-1)}><Arrow angle={180}/></button>
 <span aria-live="polite">0{picture+1} / 05</span><button aria-label="Foto siguiente" onClick={()=>move(1)}><Arrow/></button></div>
 <div className="caption">{photos[picture][2]}</div></div>
 </section>
 <section id="servicios"><small>01 / Servicios</small><h2>¿Qué estás buscando?</h2>
 <div className="catalog"><select aria-label="Elegir servicio" value={index} onChange={e=>choose(Number(e.target.value))}>{services.map(([id,name],i)=><option key={id} value={i}>{name}</option>)}</select><div className="options">{services.map(([id,name],n)=><button key={id} aria-pressed={n===index} onClick={()=>choose(n)}>{name}</button>)}</div>
 <article aria-live="polite" key={index}><small>Retilens / {String(index+1).padStart(2,'0')}</small>
 <h3>{service[1]}</h3><p>{service[2]}</p>
 <a className="btn" href={whatsapp(ref,service[1])}>Consultar por WhatsApp <Arrow angle={-45}/></a>
 </article></div>
 </section>
 <section id="consulta"><small>02 / En consulta</small><h2>De la prueba a la práctica.</h2>
 <div className="steps">{[4,2,3].map((n,i)=><figure key={n}><div className="focus"><img loading="lazy" src={'/'+photos[n][0]+'.webp'} alt={photos[n][1]}/></div><figcaption><h3>{['Evaluación lagrimal','Preparación','Práctica guiada'][i]}</h3><p>{['Según tu caso, revisamos la superficie ocular y la película lagrimal.','Conoce el lente que vas a usar y resuelve tus dudas sobre su manejo.','Practica frente al espejo cómo colocar y retirar tus lentes de contacto.'][i]}</p></figcaption></figure>)}</div></section>
 <section id="ubicacion"><div><small>03 / Quito, Ecuador</small><h2>Visítanos en Retilens</h2><p>Av. del Maestro y Río Putumayo, esquina.<br/>Frente a Teventas.</p>
 <div className="links"><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Av.+del+Maestro+y+R%C3%ADo+Putumayo+Quito+Ecuador">Ver cruce en Maps <Arrow angle={-45}/></a><a className="more" href="tel:+593997053656">099 705 3656</a></div></div>
 <div className="info"><h3>Antes de venir</h3><p>Escríbenos para confirmar tu horario y el valor de la consulta. Aceptamos tarjetas de crédito y débito.</p><a className="more" href={chat}>Preguntar por horarios <Arrow angle={-45}/></a></div></section>
 </main><footer>Retilens Óptica · Quito <a href="#inicio">Volver arriba <Arrow angle={-90}/></a></footer></>
}

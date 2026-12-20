'use client'
import {useEffect,useRef,useState,type CSSProperties} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {groups,serviceName} from './groups'
import Dust from './Dust'

/*
 Sección 2 · "Cuatro mundos".
 Los 13 servicios agrupados en cuatro escenas en profundidad. La cámara avanza
 en el eje Z: la escena actual pasa junto a la cámara y la siguiente llega desde
 el fondo. Dentro de cada lente, la foto, los anillos, el brillo y los íconos
 están a distinta distancia, así que se mueven a distinta velocidad (2.5D).
*/
export default function ServiceDepth(){
 const root=useRef<HTMLElement>(null)
 const [active,setActive]=useState(0)

 useEffect(()=>{
  const stage=root.current!
  gsap.registerPlugin(ScrollTrigger)
  const scenes=Array.from(stage.querySelectorAll<HTMLElement>('[data-world]'))
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   stage.dataset.motion='on'
   const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
    trigger:stage,start:'top top',end:()=>'+='+Math.round(innerHeight*(scenes.length-1)*1.1),pin:true,scrub:.9,
    snap:{snapTo:'labelsDirectional',inertia:false,duration:{min:.5,max:1.3},delay:.04,ease:'power2.inOut'},
    onUpdate:self=>setActive(Math.round(self.progress*(scenes.length-1)))
   }})
   scenes.forEach((scene,i)=>{
    const q=(s:string)=>scene.querySelectorAll<HTMLElement>(s)
    gsap.set(scene,{opacity:i?0:1,z:i?-1400:0})
    tl.addLabel('w'+i,i)
    if(i===0)return
    const at=i-1
    const prev=scenes[i-1],pq=(s:string)=>prev.querySelectorAll<HTMLElement>(s)
    // La escena actual pasa junto a la cámara…
    tl.to(prev,{z:700,opacity:0,duration:.55,ease:'power2.in'},at+.05)
     .to(pq('[data-orbit]'),{rotate:'+=60',duration:.55,ease:'power2.in'},at+.05)
     .to(pq('[data-depth="near"]'),{yPercent:-40,duration:.55,ease:'power2.in'},at+.05)
    // …y la siguiente llega desde el fondo.
     .to(scene,{z:0,opacity:1,duration:.6,ease:'power3.out'},at+.38)
     .fromTo(q('[data-pic]'),{scale:1.35,yPercent:8},{scale:1.08,yPercent:0,duration:.6,ease:'power3.out'},at+.38)
     .fromTo(q('[data-orbit]'),{rotate:-70},{rotate:0,duration:.7,ease:'power3.out'},at+.38)
     .fromTo(q('[data-depth="near"]'),{yPercent:70,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.5,stagger:.05,ease:'back.out(1.4)'},at+.5)
     .fromTo(q('[data-line] > span'),{autoAlpha:0,yPercent:110,rotate:4},{autoAlpha:1,yPercent:0,rotate:0,duration:.3,stagger:.05,ease:'expo.out'},at+.5)
     .fromTo(q('[data-reveal]'),{autoAlpha:0,y:26},{autoAlpha:1,y:0,duration:.26,stagger:.035,ease:'power3.out'},at+.6)
   })
   // Mouse: el lente gira levemente y cada capa se desplaza según su profundidad.
   const tilts=scenes.map(scene=>({
    rx:gsap.quickTo(scene.querySelector('[data-tilt]'),'rotationX',{duration:.9}),
    ry:gsap.quickTo(scene.querySelector('[data-tilt]'),'rotationY',{duration:.9}),
   }))
   function point(e:PointerEvent){
    if(e.pointerType!=='mouse')return
    const nx=e.clientX/innerWidth-.5,ny=e.clientY/innerHeight-.5
    for(const t of tilts){t.ry(nx*14);t.rx(-ny*12)}
   }
   stage.addEventListener('pointermove',point)
   return ()=>{stage.removeEventListener('pointermove',point);delete stage.dataset.motion}
  })
  return ()=>media.revert()
 },[])

 function jump(i:number){
  const st=ScrollTrigger.getAll().find(t=>t.trigger===root.current)
  if(!st){document.getElementById('mundo-'+groups[i].id)?.scrollIntoView({behavior:'smooth'});return}
  scrollTo({top:st.start+(st.end-st.start)*i/(groups.length-1),behavior:'smooth'})
 }

 return <section ref={root} id="mundos" className="sd" data-dark aria-label="Servicios de Retilens en cuatro grupos"
  style={{'--accent':groups[active].accent} as CSSProperties}>
  <div className="sd-sky" aria-hidden/>
  <Dust count={50}/>
  <div className="sd-head"><small>01 / Servicios</small><span>Desliza para recorrer</span></div>
  <div className="sd-space">
   {groups.map((group,i)=><article key={group.id} id={'mundo-'+group.id} className="sd-world" data-world data-on={i===active} style={{'--tone':group.accent} as CSSProperties}>
    <div className="sd-text">
     <small data-reveal>0{i+1} / 0{groups.length}</small>
     <h2>{group.title.map(line=><span data-line key={line}><span>{line}</span></span>)}</h2>
     <p data-reveal>{group.text}</p>
     <ul data-reveal>{group.items.map(id=><li key={id}><a href={'#'+id}>{serviceName(id)}<span aria-hidden>→</span></a></li>)}</ul>
    </div>
    <div className="sd-stage" aria-hidden><div className="sd-tilt" data-tilt>
     <div className="sd-orbit" data-orbit><i/><i/><i/></div>
     <div className="sd-window" data-kind={group.id==='terapia'?'owl':'photo'}>
      <img data-pic src={group.photo.src} alt="" loading="lazy" style={{objectPosition:group.photo.focus}}/>
     </div>
     <div className="sd-glint"/>
     {group.icons.map((icon,n)=><img key={icon} data-depth="near" className={'sd-icon sd-icon-'+n} src={'/hero/icons/'+icon+'.webp'} alt="" loading="lazy"/>)}
     <span className="sd-tag" data-depth="near">{group.items.length} servicios</span>
    </div></div>
   </article>)}
  </div>
  <nav className="sd-dots" aria-label="Grupos de servicios">{groups.map((group,i)=><button key={group.id} aria-current={i===active} onClick={()=>jump(i)}><span>{group.title.join(' ')}</span></button>)}</nav>
 </section>
}

'use client'
import {useEffect,useRef} from 'react'
import gsap from 'gsap'
import {BEATS,guide} from './story'

/** El búho guía: vuela a cada parada y explica con un globo corto. */
export default function Guide(){
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const el=root.current!,bird=el.querySelector<HTMLElement>('[data-bird]')!,bubble=el.querySelector<HTMLElement>('[data-bubble]')!
  const text=bubble.querySelector<HTMLElement>('p')!
  let last=-1,flight:gsap.core.Timeline|null=null
  gsap.set(bird,{scale:0})
  const compact=()=>innerWidth<800
  // El búho solo vive en el hero: si la portada ya quedó arriba, se esconde.
  const stage=document.querySelector<HTMLElement>('.hero-stage')
  const pastHero=()=>!!stage&&stage.getBoundingClientRect().bottom<innerHeight*.5
  function go(n:number){
   if(n>=0&&pastHero())n=-1
   if(n<0&&last<0)return
   if(n<0){
    // Fuera del hero el búho se despide.
    flight?.kill();last=-1
    flight=gsap.timeline().to(bubble,{autoAlpha:0,scale:.85,duration:.15}).to(bird,{scale:0,rotation:20,duration:.35,ease:'back.in(2)'})
    return
   }
   const beat=BEATS[n],first=last<0
   const x=innerWidth*(compact()?beat.mx:beat.x)/100,y=innerHeight*(compact()?beat.my:beat.y)/100
   const dir=first?0:Math.sign(x-(gsap.getProperty(el,'x') as number))
   last=n
   flight?.kill()
   flight=gsap.timeline()
   flight.to(bubble,{autoAlpha:0,scale:.85,duration:.15,ease:'power1.in'})
   if(first)flight.set(el,{x,y}).fromTo(bird,{scale:0,rotation:-20},{scale:1,rotation:0,duration:.7,ease:'back.out(2)'})
   else flight
    .to(bird,{rotation:dir*14,scale:1,duration:.25,ease:'power2.out'},0)
    .to(el,{x,duration:.85,ease:'power2.inOut'},0)
    // Sube en arco y baja: se siente como un vuelo, no un deslizamiento.
    .to(el,{y:Math.min(y,gsap.getProperty(el,'y') as number)-innerHeight*.08,duration:.42,ease:'power2.out'},0)
    .to(el,{y,duration:.43,ease:'power2.in'},.42)
    .to(bird,{rotation:0,duration:.35,ease:'back.out(3)'},.6)
   flight.add(()=>{text.textContent=beat.text;el.dataset.side=compact()?beat.mside??beat.side:beat.side})
    .fromTo(bubble,{autoAlpha:0,scale:.6,y:10},{autoAlpha:1,scale:1,y:0,duration:.45,ease:'back.out(2.2)'})
  }
  const off=guide.listen(go)
  const resize=()=>{if(last>=0){const b=BEATS[last];gsap.set(el,{x:innerWidth*(compact()?b.mx:b.x)/100,y:innerHeight*(compact()?b.my:b.y)/100})}}
  addEventListener('resize',resize)
  let queued=0
  const onScroll=()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;if(last>=0&&pastHero())go(-1)})}
  addEventListener('scroll',onScroll,{passive:true})
  return ()=>{off();flight?.kill();removeEventListener('resize',resize);removeEventListener('scroll',onScroll);cancelAnimationFrame(queued)}
 },[])
 return <div ref={root} className="guide" data-side="left" aria-live="polite">
  <div className="guide-bird" data-bird><img src="/hero/buho-192.webp" alt="Búho de Retilens" width="96" height="96"/></div>
  <div className="guide-bubble" data-bubble><p/></div>
 </div>
}

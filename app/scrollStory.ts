import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {ScrollToPlugin} from 'gsap/ScrollToPlugin'
import {Observer} from 'gsap/Observer'
import {guide} from './story'

/**
 Fija una sección y la recorre con el scroll: un gesto = una parada.
 Dentro de la sección el scroll nativo se bloquea (rueda y dedo) y cada gesto
 lleva la página, rápido y exacto, a la parada siguiente o anterior; desde la
 última, el siguiente gesto baja a la sección de abajo. Así ni la inercia del
 trackpad ni el impulso del dedo en iPhone pasan de largo una escena.
 El búho dice la frase de cada parada. `stops` son los ids de story.ts.
*/
export type Scene={layout:()=>void,build:(tl:gsap.core.Timeline,at:number)=>(()=>void)|void}

export function storyTimeline(stage:HTMLElement,stops:string[],screensPerStop=1,{last:final=false}:{last?:boolean}={}){
 gsap.registerPlugin(ScrollTrigger,ScrollToPlugin,Observer)
 const last=stops.length-1
 let busy=false,at=0,settled=0
 // En iPhone la barra del navegador cambia el alto al subir: no se recalcula por eso.
 ScrollTrigger.config({ignoreMobileResize:true})
 const st=()=>tl.scrollTrigger!
 const yOf=(i:number)=>st().start+(st().end-st().start)*i/last
 const go=(y:number,i:number)=>{
  at=i;busy=true
  gsap.to(window,{scrollTo:{y,autoKill:false},duration:.65,ease:'power2.inOut',overwrite:true,
   onComplete:()=>{
    // Si algo movió la página en el camino (la barra del navegador en iPhone),
    // se corrige al punto exacto de la parada antes de soltar el control.
    const exact=i===last&&y>st().end?y:yOf(i)
    if(Math.abs(scrollY-exact)>2)scrollTo(0,exact)
    gsap.delayedCall(.45,()=>{busy=false;settled=performance.now()})
   }})
 }
 // Gesto hacia abajo: siguiente parada; desde la última, a la sección de abajo.
 const next=()=>{if(busy)return;if(at<last)go(yOf(at+1),at+1);else go(st().end+innerHeight,last)}
 const prev=()=>{if(busy||at<=0)return;go(yOf(at-1),at-1)}
 // wheelSpeed -1: rueda hacia abajo y dedo hacia arriba cuentan igual (onUp).
 const gesture=Observer.create({target:window,type:'wheel,touch',wheelSpeed:-1,tolerance:12,preventDefault:true,onUp:next,onDown:prev})
 gesture.disable()
 // El control por gestos solo vale mientras la sección está fijada.
 const sync=()=>{
  if(!tl.scrollTrigger)return
  const y=scrollY,inside=y>=st().start-2&&y<=st().end+2
  if(inside&&!gesture.isEnabled)gesture.enable()
  else if(!inside&&gesture.isEnabled)gesture.disable()
 }
 const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
  trigger:stage,start:'top top',end:()=>'+='+Math.round(innerHeight*last*screensPerStop),pin:true,anticipatePin:1,scrub:.25,
  invalidateOnRefresh:true,
  onUpdate:self=>{
   guide.say(stops[Math.round(self.progress*last)])
   sync()
   // Justo después de un viaje, el rebote o la inercia no cuentan como gesto nuevo.
   if(busy||performance.now()-settled<700)return
   // Entró con scroll nativo (desde abajo, o un enlace): se queda en la primera
   // parada que alcanzó, sin pasar de largo, y frena el impulso.
   const p=self.progress*last
   if(Math.abs(p-Math.round(p))<.005)return
   const i=self.direction<0?Math.ceil(p):Math.floor(p)
   go(yOf(i),i)
  },
  onToggle:self=>{if(self.isActive)guide.say(stops[Math.round(self.progress*last)]);if(!busy)at=Math.round(self.progress*last);sync()},
 }})
 // Mientras viaja, la rueda y el dedo no mueven la página (también fuera de la sección).
 const hold=(e:Event)=>{if(busy&&e.cancelable)e.preventDefault()}
 addEventListener('wheel',hold,{passive:false})
 addEventListener('touchmove',hold,{passive:false})
 ScrollTrigger.addEventListener('refresh',sync)
 // Se revisa en cada scroll de la página, no solo dentro de la sección.
 const watch=ScrollTrigger.create({start:0,end:'max',onUpdate:sync})
 requestAnimationFrame(sync)
 ;(tl as gsap.core.Timeline & {release?:()=>void}).release=()=>{gesture.kill();watch.kill();ScrollTrigger.removeEventListener('refresh',sync);removeEventListener('wheel',hold);removeEventListener('touchmove',hold)}
 stops.forEach((_,i)=>tl.addLabel('p'+i,i))
 const sayNow=()=>guide.say(stops[Math.round((tl.scrollTrigger?.progress??0)*last)])
 // Al acercarse la sección (antes de fijarse) el búho ya vuela a su primera parada.
 ScrollTrigger.create({trigger:stage,start:'top 55%',end:'bottom 45%',onEnter:()=>sayNow(),onEnterBack:()=>sayNow()})
 // Al pasar el final del hero (un poco más abajo, no justo en la última parada) el búho se despide.
 if(final)ScrollTrigger.create({start:()=>(tl.scrollTrigger?.end??0)+innerHeight*.35,end:'max',onEnter:()=>guide.hide(),onLeaveBack:()=>sayNow()})
 // Una duración fija de `last` unidades, aunque la última parada no tenga tweens.
 tl.set({},{},last)
 return tl
}

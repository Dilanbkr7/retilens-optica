import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {guide} from './story'

/**
 Fija una sección y la recorre con el scroll: una parada por gesto (snap a
 etiquetas, sin inercia) y el búho dice la frase de cada parada.
 `stops` son los ids de story.ts, uno por etiqueta 0, 1, 2…
*/
/** Una escena del hero: se mide (`layout`) y agrega sus tweens desde la parada `at`. */
export type Scene={layout:()=>void,build:(tl:gsap.core.Timeline,at:number)=>(()=>void)|void}

export function storyTimeline(stage:HTMLElement,stops:string[],screensPerStop=1,{last:final=false}:{last?:boolean}={}){
 gsap.registerPlugin(ScrollTrigger)
 const last=stops.length-1
 const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
  trigger:stage,start:'top top',end:()=>'+='+Math.round(innerHeight*last*screensPerStop),pin:true,anticipatePin:1,scrub:.5,
  invalidateOnRefresh:true,
  snap:{snapTo:'labelsDirectional',inertia:false,duration:{min:.3,max:.7},delay:.02,ease:'power2.inOut'},
  onUpdate:self=>guide.say(stops[Math.round(self.progress*last)]),
  onToggle:self=>{if(self.isActive)guide.say(stops[Math.round(self.progress*last)])},
 }})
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

import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {ScrollToPlugin} from 'gsap/ScrollToPlugin'
import {guide} from './story'

/**
 Fija una sección y la recorre con el scroll: un gesto = una parada. Al primer
 movimiento la página viaja sola y rápido a la parada siguiente (o anterior) y,
 mientras viaja y un instante después, ignora la rueda y el dedo: así la
 inercia del trackpad o un segundo gesto no se saltan la sección siguiente.
 El búho dice la frase de cada parada. `stops` son los ids de story.ts.
*/
export type Scene={layout:()=>void,build:(tl:gsap.core.Timeline,at:number)=>(()=>void)|void}

export function storyTimeline(stage:HTMLElement,stops:string[],screensPerStop=1,{last:final=false}:{last?:boolean}={}){
 gsap.registerPlugin(ScrollTrigger,ScrollToPlugin)
 const last=stops.length-1
 let busy=false,at=0
 const travel=(i:number)=>{
  const st=tl.scrollTrigger!
  at=i;busy=true
  gsap.to(window,{scrollTo:{y:st.start+(st.end-st.start)*i/last,autoKill:false},duration:.65,ease:'power2.inOut',overwrite:true,
   onComplete:()=>{gsap.delayedCall(.4,()=>{busy=false})}})
 }
 const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
  trigger:stage,start:'top top',end:()=>'+='+Math.round(innerHeight*last*screensPerStop),pin:true,anticipatePin:1,scrub:.25,
  invalidateOnRefresh:true,
  onUpdate:self=>{
   guide.say(stops[Math.round(self.progress*last)])
   if(busy)return
   const p=self.progress*last
   // Se movió desde la parada en la que estaba: viaja a la siguiente en esa dirección.
   if(self.direction>0&&p>at+.01&&at<last)travel(Math.min(last,Math.floor(p)+1))
   else if(self.direction<0&&p<at-.01&&at>0)travel(Math.max(0,Math.ceil(p)-1))
   else if(Math.abs(p-Math.round(p))<.01)at=Math.round(p)
  },
  onToggle:self=>{if(self.isActive)guide.say(stops[Math.round(self.progress*last)]);at=Math.round(self.progress*last)},
 }})
 // Mientras viaja, la rueda y el dedo no mueven la página.
 const hold=(e:Event)=>{if(busy&&e.cancelable)e.preventDefault()}
 addEventListener('wheel',hold,{passive:false})
 addEventListener('touchmove',hold,{passive:false})
 ;(tl as gsap.core.Timeline & {release?:()=>void}).release=()=>{removeEventListener('wheel',hold);removeEventListener('touchmove',hold)}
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

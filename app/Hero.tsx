'use client'
import {useEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {storyTimeline,type Scene} from './scrollStory'
import EyeMacro from './EyeMacro'
import EyeLayers from './EyeLayers'

/*
 El hero: una sola pantalla fijada con dos escenas y un solo gesto.
 hola (el ojo) → abierto (entramos por la pupila y aparece el despiece alineado).
 Un gesto por parada; el búho dice una frase en cada una y se va al terminar.
*/
export default function Hero({chat}:{chat:string}){
 const root=useRef<HTMLElement>(null)
 const macro=useRef<Scene|null>(null),layers=useRef<Scene|null>(null)
 useEffect(()=>{
  const stage=root.current!
  const scenes=[macro.current,layers.current].filter(Boolean) as Scene[]
  const layout=()=>scenes.forEach(s=>s.layout())
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   stage.dataset.motion='on'
   ScrollTrigger.addEventListener('refreshInit',layout)
   const tl=storyTimeline(stage,['hola','abierto'],1,{last:true})
   const undo=[macro.current?.build(tl,0),layers.current?.build(tl,1)]
   return ()=>{(tl as typeof tl & {release?:()=>void}).release?.();undo.forEach(u=>u&&u());ScrollTrigger.removeEventListener('refreshInit',layout);delete stage.dataset.motion}
  })
  return ()=>media.revert()
 },[])
 return <section ref={root} className="hero-stage" id="inicio" data-dark aria-label="Retilens Óptica">
  <EyeMacro chat={chat} scene={macro}/>
  <EyeLayers scene={layers}/>
 </section>
}

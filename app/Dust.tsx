'use client'
import {useEffect,useRef} from 'react'

/** Motas de luz azul que flotan en profundidad. Canvas a media resolución y solo mientras se ve. */
export default function Dust({count=70}:{count?:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const canvas=ref.current!,ctx=canvas.getContext('2d')!
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  let w=0,h=0,frame=0,visible=true
  // Semilla fija: mismo patrón en cada visita.
  let seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647
  const dots=Array.from({length:count},()=>({x:rand(),y:rand(),z:.2+rand()*.8,p:rand()*6.28}))
  const sprite=document.createElement('canvas');sprite.width=sprite.height=32
  const sc=sprite.getContext('2d')!,grad=sc.createRadialGradient(16,16,0,16,16,16)
  grad.addColorStop(0,'rgba(190,250,255,1)');grad.addColorStop(.35,'rgba(90,200,255,.45)');grad.addColorStop(1,'rgba(40,120,255,0)')
  sc.fillStyle=grad;sc.fillRect(0,0,32,32)
  function size(){const r=canvas.getBoundingClientRect();w=canvas.width=Math.round(r.width/2);h=canvas.height=Math.round(r.height/2)}
  // Si la escena que la contiene está oculta (autoAlpha de GSAP), no se dibuja.
  const host=canvas.parentElement!
  function draw(t:number){
   frame=visible?requestAnimationFrame(draw):0
   if(host.style.visibility==='hidden')return
   ctx.clearRect(0,0,w,h)
   const sy=window.scrollY
   for(const d of dots){
    const y=((d.y*h-t*.006*d.z-sy*.15*d.z)%h+h)%h
    const x=d.x*w+Math.sin(t*.0004+d.p)*10*d.z
    const s=3+d.z*9
    ctx.globalAlpha=.25+.55*d.z*(.6+.4*Math.sin(t*.002+d.p))
    ctx.drawImage(sprite,x-s/2,y-s/2,s,s)
   }
  }
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!frame)frame=requestAnimationFrame(draw)})
  size();io.observe(canvas);addEventListener('resize',size)
  return ()=>{cancelAnimationFrame(frame);io.disconnect();removeEventListener('resize',size)}
 },[count])
 return <canvas ref={ref} className="dust" aria-hidden/>
}

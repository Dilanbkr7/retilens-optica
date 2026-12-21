'use client'
import {useEffect,useRef} from 'react'

/*
 Fondo azul difuminado que se mueve solo, como un video.
 Se pinta en un lienzo diminuto (96 × 60 px) y el navegador lo estira a toda la
 pantalla: el estirado suaviza las manchas sin usar filtros, así que cuesta muy
 poco. Solo anima mientras se ve; con "reducir movimiento" queda quieto.
*/
// Manchas: color, radio (fracción del ancho) y su recorrido (centro, amplitud, velocidad).
const BLOBS:[string,number,number,number,number,number,number,number][]=[
 // color,       r,    cx,  cy,  ax,  ay,  sx,   sy
 ['0,60,230',    .95,  .2,  .3,  .35, .3,  .06,  .05],
 ['0,110,235',   .85,  .85, .25, .3,  .35, .05,  .07],
 ['0,170,240',   .7,   .5,  .9,  .4,  .25, .08,  .06],
 ['20,40,170',   1.0,  .45, .55, .35, .35, .04,  .045],
]

export default function Aurora(){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const c=ref.current!,ctx=c.getContext('2d',{alpha:false})!
  const W=c.width,H=c.height
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  let raf=0,on=false
  const start=performance.now()
  function draw(now:number){
   const t=(now-start)/1000
   // Base: un degradado que cruza toda la pantalla y va girando despacio.
   ctx.globalCompositeOperation='source-over'
   const a=t*.12,cx=W/2,cy=H/2,L=W*.9
   const base=ctx.createLinearGradient(cx-Math.cos(a)*L,cy-Math.sin(a)*L,cx+Math.cos(a)*L,cy+Math.sin(a)*L)
   base.addColorStop(0,'#000514');base.addColorStop(.45,'#04205e');base.addColorStop(.7,'#062c80');base.addColorStop(1,'#00081c')
   ctx.fillStyle=base;ctx.fillRect(0,0,W,H)
   ctx.globalCompositeOperation='lighter'
   for(const [rgb,r,cx,cy,ax,ay,sx,sy] of BLOBS){
    const x=(cx+Math.sin(t*sx*Math.PI*2)*ax)*W,y=(cy+Math.cos(t*sy*Math.PI*2+cx*5)*ay)*H
    const R=r*W*(1+.15*Math.sin(t*.3+cy*7))
    const g=ctx.createRadialGradient(x,y,0,x,y,R)
    g.addColorStop(0,`rgba(${rgb},.42)`);g.addColorStop(.5,`rgba(${rgb},.16)`);g.addColorStop(1,`rgba(${rgb},0)`)
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
   }
   // Sombra profunda que también se desplaza, para dar contraste a las letras.
   ctx.globalCompositeOperation='source-over'
   const dx=(.6+Math.sin(t*.09*Math.PI*2)*.3)*W,dy=(.5+Math.cos(t*.07*Math.PI*2)*.35)*H
   const d=ctx.createRadialGradient(dx,dy,0,dx,dy,.7*W)
   d.addColorStop(0,'rgba(0,4,18,.8)');d.addColorStop(1,'rgba(0,6,24,0)')
   ctx.fillStyle=d;ctx.fillRect(0,0,W,H)
   if(on&&!still)raf=requestAnimationFrame(draw)
  }
  draw(start+4000)
  const io=new IntersectionObserver(([e])=>{
   on=e.isIntersecting
   cancelAnimationFrame(raf)
   if(on&&!still)raf=requestAnimationFrame(draw)
  })
  io.observe(c)
  return ()=>{io.disconnect();cancelAnimationFrame(raf)}
 },[])
 return <canvas ref={ref} className="aurora-canvas" width={96} height={60} aria-hidden/>
}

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
 // color,       r,   cx,  cy,  ax,  ay,  sx,   sy
 ['0,64,255',    .55, .2,  .25, .25, .2,  .11,  .09],
 ['0,140,255',   .5,  .8,  .3,  .22, .25, .08,  .13],
 ['0,200,255',   .38, .55, .85, .3,  .18, .14,  .1 ],
 ['10,40,180',   .6,  .4,  .55, .3,  .3,  .07,  .06],
 ['0,230,255',   .26, .15, .8,  .18, .2,  .17,  .15],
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
   ctx.globalCompositeOperation='source-over'
   ctx.fillStyle='#000a24';ctx.fillRect(0,0,W,H)
   ctx.globalCompositeOperation='lighter'
   for(const [rgb,r,cx,cy,ax,ay,sx,sy] of BLOBS){
    const x=(cx+Math.sin(t*sx*Math.PI*2)*ax)*W,y=(cy+Math.cos(t*sy*Math.PI*2+cx*5)*ay)*H
    const R=r*W*(1+.15*Math.sin(t*.3+cy*7))
    const g=ctx.createRadialGradient(x,y,0,x,y,R)
    g.addColorStop(0,`rgba(${rgb},.75)`);g.addColorStop(.55,`rgba(${rgb},.28)`);g.addColorStop(1,`rgba(${rgb},0)`)
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
   }
   // Sombra profunda que también se desplaza, para dar contraste a las letras.
   ctx.globalCompositeOperation='source-over'
   const dx=(.6+Math.sin(t*.09*Math.PI*2)*.3)*W,dy=(.5+Math.cos(t*.07*Math.PI*2)*.35)*H
   const d=ctx.createRadialGradient(dx,dy,0,dx,dy,.45*W)
   d.addColorStop(0,'rgba(0,6,24,.85)');d.addColorStop(1,'rgba(0,6,24,0)')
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

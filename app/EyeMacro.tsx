'use client'
import {useEffect,useRef,type RefObject} from 'react'
import gsap from 'gsap'
import {paintIris} from './iris'
import type {Scene} from './scrollStory'

/*
 Escena 1 del hero · El ojo.
 Un ojo en macro dibujado por código, limpio. Con un gesto la pupila se dilata
 y la cámara entra en ella; de esa oscuridad sale la escena 2 (las capas).
*/
function geometry(w:number,h:number){
 const compact=w<800
 const R=compact?Math.min(w*.46,h*.3):Math.max(h*.44,w*.25)
 return {cx:w*.5,cy:h*(compact?.42:.5),R,compact}
}

/** Piel, esclera, iris, pestañas y brillos, a la medida de la pantalla. */
function paintEye(canvas:HTMLCanvasElement,w:number,h:number){
 const dpr=Math.min(devicePixelRatio||1,1.5)
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 const c=canvas.getContext('2d')!;c.scale(dpr,dpr)
 const {cx,cy,R}=geometry(w,h)
 let seed=3;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647
 // Piel
 const skin=c.createRadialGradient(cx,cy,R*.5,cx,cy,Math.max(w,h)*.8)
 skin.addColorStop(0,'#b9806a');skin.addColorStop(.5,'#8d5a4a');skin.addColorStop(1,'#2a1612')
 c.fillStyle=skin;c.fillRect(0,0,w,h)
 for(let i=0;i<5000;i++){c.fillStyle=`rgba(${rand()>.5?255:40},${rand()>.5?210:20},${rand()>.5?190:15},${rand()*.05})`;c.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*2)}
 // Abertura del ojo (almendra)
 const L={x:cx-R*1.55,y:cy+R*.12},Rt={x:cx+R*1.55,y:cy+R*.05}
 const top=cy-R*.82,bottom=cy+R*.95
 const almond=new Path2D()
 almond.moveTo(L.x,L.y)
 almond.bezierCurveTo(cx-R*.9,top-R*.18,cx+R*.8,top-R*.22,Rt.x,Rt.y)
 almond.bezierCurveTo(cx+R*.9,bottom+R*.1,cx-R*.8,bottom+R*.12,L.x,L.y)
 // Sombra del párpado alrededor
 c.save();c.shadowColor='rgba(40,10,5,.8)';c.shadowBlur=R*.25;c.fillStyle='#e9ddd4';c.fill(almond);c.restore()
 c.save();c.clip(almond)
 const sclera=c.createRadialGradient(cx,cy,R*.8,cx,cy,R*1.7)
 sclera.addColorStop(0,'#f4efe9');sclera.addColorStop(.6,'#e6d3cb');sclera.addColorStop(1,'#b98579')
 c.fillStyle=sclera;c.fillRect(0,0,w,h)
 // Venitas
 for(let i=0;i<26;i++){
  const side=rand()>.5?1:-1,y0=cy+(rand()-.5)*R*1.2
  c.strokeStyle=`rgba(${170+rand()*40|0},${40+rand()*30|0},${40+rand()*20|0},${.25+rand()*.35})`;c.lineWidth=.6+rand()*1.4
  c.beginPath();c.moveTo(cx+side*R*1.6,y0)
  c.bezierCurveTo(cx+side*R*(1.3+rand()*.2),y0+(rand()-.5)*R*.3,cx+side*R*(1.15+rand()*.1),y0+(rand()-.5)*R*.3,cx+side*R*(1.02+rand()*.08),cy+(rand()-.5)*R*.9);c.stroke()
 }
 // Iris
 const iris=paintIris(Math.round(R*2*dpr))
 c.drawImage(iris,cx-R,cy-R,R*2,R*2)
 // Reflejo del cielo y de una ventana sobre la córnea
 const sky=c.createLinearGradient(0,cy-R,0,cy)
 sky.addColorStop(0,'rgba(210,235,255,.55)');sky.addColorStop(1,'rgba(210,235,255,0)')
 c.fillStyle=sky;c.beginPath();c.ellipse(cx,cy-R*.15,R*.86,R*.62,0,Math.PI,0);c.fill()
 c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(cx-R*.42,cy-R*.4,R*.12,R*.07,-.5,0,Math.PI*2);c.fill()
 // Sombra del párpado superior sobre el ojo
 const lid=c.createLinearGradient(0,top-R*.2,0,top+R*.55)
 lid.addColorStop(0,'rgba(30,10,6,.85)');lid.addColorStop(1,'rgba(30,10,6,0)')
 c.fillStyle=lid;c.fillRect(0,0,w,h)
 c.restore()
 // Pestañas
 const lash=(x:number,y:number,dx:number,dy:number,len:number,width:number)=>{
  c.lineWidth=width;c.strokeStyle=`rgba(12,6,4,${.7+rand()*.3})`;c.beginPath();c.moveTo(x,y)
  c.quadraticCurveTo(x+dx*len*.2,y+dy*len*.8,x+dx*len*1.1,y+dy*len*.9);c.stroke()
 }
 for(let i=0;i<520;i++){
  const t=rand(),u=1-t
  const x=u*u*u*L.x+3*u*u*t*(cx-R*.9)+3*u*t*t*(cx+R*.8)+t*t*t*Rt.x
  const y=u*u*u*L.y+3*u*u*t*(top-R*.18)+3*u*t*t*(top-R*.22)+t*t*t*Rt.y
  lash(x,y,(t-.5)*1.6+(rand()-.5)*.4,-.9-rand()*.3,R*(.1+rand()*.16)*(1.2-Math.abs(t-.5)),1.2+rand()*2.2)
 }
 for(let i=0;i<120;i++){
  const t=rand(),u=1-t
  const x=u*u*u*Rt.x+3*u*u*t*(cx+R*.9)+3*u*t*t*(cx-R*.8)+t*t*t*L.x
  const y=u*u*u*Rt.y+3*u*u*t*(bottom+R*.1)+3*u*t*t*(bottom+R*.12)+t*t*t*L.y
  lash(x,y,(.5-t)*1.2+(rand()-.5)*.4,1+rand()*.3,R*(.08+rand()*.16),.8+rand()*1.4)
 }
}

export default function EyeMacro({chat,scene}:{chat:string,scene:RefObject<Scene|null>}){
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const stage=root.current!,canvas=stage.querySelector('canvas')!
  const $=(s:string)=>stage.querySelector<HTMLElement>(s)!,$$=(s:string)=>Array.from(stage.querySelectorAll<HTMLElement>(s))
  const pupil=$('[data-pupil]'),eye=$('[data-eye]')
  let w=0,h=0
  function layout(){
   if(w===stage.clientWidth&&h===stage.clientHeight)return
   w=stage.clientWidth;h=stage.clientHeight
   paintEye(canvas,w,h)
   const g=geometry(w,h),size=g.R*2*.27*1.08
   gsap.set(pupil,{left:g.cx-size/2,top:g.cy-size/2,width:size,height:size})
   gsap.set(eye,{transformOrigin:`${g.cx}px ${g.cy}px`})
  }
  layout()
  stage.dataset.ready='true'
  // El canvas y la pupila siempre se redibujan juntos al cambiar el tamaño.
  let queued=0
  const resize=()=>{cancelAnimationFrame(queued);queued=requestAnimationFrame(layout)}
  addEventListener('resize',resize)
  scene.current={layout,build(tl,at){
   const zoom=()=>Math.max(w,h)/(geometry(w,h).R*.27)
   tl.to($$('[data-copy] > *'),{autoAlpha:0,y:-40,duration:.2,stagger:.025,ease:'power2.in'},at)
    .to($('[data-cue]'),{autoAlpha:0,duration:.1},at)
    // La pupila se dilata y la cámara entra en ella.
    .to(pupil,{scale:1.7,duration:.3,ease:'power2.out'},at+.03)
    .to(eye,{scale:()=>zoom()*1.3,duration:.6,ease:'power3.in'},at+.18)
    .to(pupil,{scale:zoom,duration:.6,ease:'power3.in'},at+.18)
    .to(stage,{autoAlpha:0,duration:.12,ease:'none'},at+.72)
   // Mouse: el ojo apenas sigue al puntero.
   const look={x:gsap.quickTo($('[data-look]'),'x',{duration:.9}),y:gsap.quickTo($('[data-look]'),'y',{duration:.9})}
   const point=(e:PointerEvent)=>{if(e.pointerType!=='mouse')return;look.x((e.clientX/w-.5)*-10);look.y((e.clientY/h-.5)*-10)}
   addEventListener('pointermove',point)
   return ()=>removeEventListener('pointermove',point)
  }}
  return ()=>{scene.current=null;cancelAnimationFrame(queued);removeEventListener('resize',resize)}
 },[scene])

 return <div ref={root} className="em" aria-label="Retilens Óptica">
  <div className="em-eye" data-eye aria-hidden><div className="em-look" data-look><canvas/><div className="em-pupil" data-pupil/></div></div>
  <div className="em-shade" aria-hidden/>
  <div className="em-copy" data-copy>
   <small><span className="dot"/> Retilens Óptica · Quito</small>
   <h1>Tus ojos,<br/><em>en primer plano.</em></h1>
   <p>Contactología, examen visual y óptica en Quito.</p>
   <div className="links"><a className="btn" href={chat}>Cita por WhatsApp</a></div>
  </div>
  <div className="em-cue" data-cue aria-hidden><span/>Desliza</div>
 </div>
}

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

/** Piel, párpados, esclera, iris, pestañas y reflejos, a la medida de la pantalla. */
function paintEye(canvas:HTMLCanvasElement,w:number,h:number){
 const dpr=Math.min(devicePixelRatio||1,1.5)
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 const c=canvas.getContext('2d')!;c.scale(dpr,dpr)
 const {cx,cy,R}=geometry(w,h)
 let seed=3;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647
 const blur=(px:number)=>{c.filter=px>0?`blur(${px}px)`:'none'}
 // ── Piel: base cálida, manchas suaves, poros y arrugas finas (con poco foco).
 const skin=c.createRadialGradient(cx,cy,R*.6,cx,cy,Math.max(w,h)*.85)
 skin.addColorStop(0,'#c48a70');skin.addColorStop(.35,'#a56c55');skin.addColorStop(.7,'#6e3f31');skin.addColorStop(1,'#1d0d09')
 c.fillStyle=skin;c.fillRect(0,0,w,h)
 blur(R*.06)
 for(let i=0;i<160;i++){const x=rand()*w,y=rand()*h,s=R*(.08+rand()*.35);const g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,rand()>.5?'rgba(150,60,45,.12)':'rgba(235,180,150,.1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2)}
 blur(.6)
 for(let i=0;i<9000;i++){c.fillStyle=rand()>.55?`rgba(60,22,14,${.05+rand()*.1})`:`rgba(255,220,200,${.03+rand()*.06})`;const s=.6+rand()*1.6;c.fillRect(rand()*w,rand()*h,s,s)}
 // Arrugas bajo el ojo y pliegue del párpado.
 for(let i=0;i<14;i++){
  const y0=cy+R*(1.05+i*.07+rand()*.04),sp=R*(1.3-i*.03)
  c.strokeStyle=`rgba(70,28,18,${.12+rand()*.1})`;c.lineWidth=1+rand()*1.5
  c.beginPath();c.moveTo(cx-sp,y0-R*.1);c.quadraticCurveTo(cx,y0+R*.18,cx+sp,y0-R*.12);c.stroke()
 }
 blur(R*.02)
 c.strokeStyle='rgba(45,16,10,.55)';c.lineWidth=R*.05
 c.beginPath();c.moveTo(cx-R*1.7,cy-R*.35);c.bezierCurveTo(cx-R*.9,cy-R*1.42,cx+R*.9,cy-R*1.45,cx+R*1.75,cy-R*.45);c.stroke()
 c.strokeStyle='rgba(255,210,190,.18)';c.lineWidth=R*.04
 c.beginPath();c.moveTo(cx-R*1.6,cy-R*.5);c.bezierCurveTo(cx-R*.9,cy-R*1.58,cx+R*.9,cy-R*1.6,cx+R*1.7,cy-R*.6);c.stroke()
 blur(0)
 // ── Abertura del ojo (almendra) con borde del párpado.
 const L={x:cx-R*1.55,y:cy+R*.14},Rt={x:cx+R*1.55,y:cy+R*.04}
 const top=cy-R*.84,bottom=cy+R*.95
 const almond=new Path2D()
 almond.moveTo(L.x,L.y)
 almond.bezierCurveTo(cx-R*.9,top-R*.18,cx+R*.8,top-R*.22,Rt.x,Rt.y)
 almond.bezierCurveTo(cx+R*.9,bottom+R*.1,cx-R*.8,bottom+R*.12,L.x,L.y)
 // Grosor del párpado y línea de agua (húmeda, rosada).
 c.save();blur(R*.03);c.lineWidth=R*.12;c.strokeStyle='#8a4a3c';c.stroke(almond);blur(0);c.lineWidth=R*.045;c.strokeStyle='#c97a70';c.stroke(almond);c.restore()
 c.save();c.clip(almond)
 const sclera=c.createRadialGradient(cx,cy,R*.85,cx,cy,R*1.75)
 sclera.addColorStop(0,'#f6f1ec');sclera.addColorStop(.5,'#ece0d8');sclera.addColorStop(.85,'#cfa99d');sclera.addColorStop(1,'#9a6458')
 c.fillStyle=sclera;c.fillRect(0,0,w,h)
 // Carúncula (rincón interno).
 const car=c.createRadialGradient(L.x+R*.16,L.y-R*.04,0,L.x+R*.16,L.y-R*.04,R*.26)
 car.addColorStop(0,'rgba(214,110,105,.95)');car.addColorStop(.6,'rgba(200,110,100,.5)');car.addColorStop(1,'rgba(200,110,100,0)')
 c.fillStyle=car;c.fillRect(L.x-R*.2,L.y-R*.4,R*.7,R*.8)
 // Vasos: ramificados, finos.
 const vessel=(x:number,y:number,a:number,len:number,wd:number,depth:number)=>{
  let px=x,py=y
  c.lineWidth=wd;c.beginPath();c.moveTo(px,py)
  for(let s=0;s<8;s++){a+=(rand()-.5)*.6;px+=Math.cos(a)*len/8;py+=Math.sin(a)*len/8;c.lineTo(px,py)}
  c.stroke()
  if(depth>0&&rand()>.3)vessel(px,py,a+(rand()-.5)*1.4,len*.6,wd*.6,depth-1)
 }
 for(let i=0;i<34;i++){
  const side=rand()>.5?1:-1,y0=cy+(rand()-.5)*R*1.1
  c.strokeStyle=`rgba(${165+rand()*45|0},${35+rand()*30|0},${40+rand()*25|0},${.25+rand()*.4})`
  vessel(cx+side*R*(1.45+rand()*.15),y0,side>0?Math.PI+(rand()-.5)*.6:(rand()-.5)*.6,R*(.3+rand()*.35),.6+rand()*1.6,2)
 }
 // Iris con sombra de contacto sobre la esclera.
 c.save();blur(R*.05);c.fillStyle='rgba(60,30,25,.35)';c.beginPath();c.arc(cx,cy+R*.03,R*1.04,0,Math.PI*2);c.fill();c.restore()
 const iris=paintIris(Math.round(R*2*dpr))
 c.drawImage(iris,cx-R,cy-R,R*2,R*2)
 // Sombra del párpado superior y de las pestañas sobre el ojo.
 const lid=c.createLinearGradient(0,top-R*.25,0,top+R*.7)
 lid.addColorStop(0,'rgba(25,8,5,.92)');lid.addColorStop(.55,'rgba(25,8,5,.35)');lid.addColorStop(1,'rgba(25,8,5,0)')
 c.fillStyle=lid;c.fillRect(0,0,w,h)
 // Esquinas más oscuras (volumen del globo ocular).
 const ball=c.createRadialGradient(cx,cy,R*1.05,cx,cy,R*1.7)
 ball.addColorStop(0,'rgba(80,30,25,0)');ball.addColorStop(1,'rgba(80,30,25,.45)')
 c.fillStyle=ball;c.fillRect(0,0,w,h)
 // ── Córnea: reflejo de ventana, aro de luz del consultorio y brillo puntual.
 c.save();c.beginPath();c.arc(cx,cy,R*1.02,0,Math.PI*2);c.clip()
 c.save();c.translate(cx-R*.42,cy-R*.36);c.rotate(-.18);blur(R*.012)
 const win=(x:number,y:number,ww:number,hh:number)=>{const g=c.createLinearGradient(x,y,x+ww,y+hh);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(220,240,255,.18)');c.fillStyle=g;c.beginPath();c.roundRect(x,y,ww,hh,R*.025);c.fill()}
 const pw=R*.16,ph=R*.13,gap=R*.025
 win(-pw-gap/2,-ph-gap/2,pw,ph);win(gap/2,-ph-gap/2,pw,ph);win(-pw-gap/2,gap/2,pw,ph*.9);win(gap/2,gap/2,pw,ph*.9)
 c.restore()
 blur(R*.008)
 c.strokeStyle='rgba(235,248,255,.45)';c.lineWidth=R*.022
 c.beginPath();c.ellipse(cx+R*.05,cy-R*.02,R*.56,R*.5,0,Math.PI*1.05,Math.PI*1.95);c.stroke()
 c.strokeStyle='rgba(235,248,255,.18)';c.beginPath();c.ellipse(cx+R*.05,cy-R*.02,R*.56,R*.5,0,Math.PI*.1,Math.PI*.9);c.stroke()
 blur(0)
 c.fillStyle='#fff';c.beginPath();c.ellipse(cx+R*.3,cy-R*.3,R*.035,R*.028,0,0,Math.PI*2);c.fill()
 const sky=c.createRadialGradient(cx-R*.2,cy-R*.55,0,cx-R*.2,cy-R*.55,R*1.1)
 sky.addColorStop(0,'rgba(200,230,255,.22)');sky.addColorStop(1,'rgba(200,230,255,0)')
 c.fillStyle=sky;c.fillRect(cx-R*1.1,cy-R*1.1,R*2.2,R*2.2)
 c.restore()
 // Menisco lagrimal: línea húmeda brillante sobre el párpado inferior.
 c.save();blur(R*.006);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=R*.014
 c.beginPath();c.moveTo(cx-R*1.2,cy+R*.62);c.bezierCurveTo(cx-R*.6,bottom+R*.05,cx+R*.6,bottom+R*.04,cx+R*1.25,cy+R*.55);c.stroke();c.restore()
 c.restore()
 // ── Pestañas afiladas, en mechones, con desenfoque leve en las de atrás.
 const curve=(t:number,p0:{x:number,y:number},p1:number[],p2:number[],p3:{x:number,y:number})=>{const u=1-t;return {x:u*u*u*p0.x+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3.x,y:u*u*u*p0.y+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3.y}}
 const lash=(x:number,y:number,dx:number,dy:number,len:number,wd:number,curl:number)=>{
  // Polígono que se afina hacia la punta.
  const pts:number[][]=[]
  for(let i=0;i<=10;i++){const t=i/10;pts.push([x+dx*len*t+curl*len*t*t*Math.sign(dx||1)*.35,y+dy*len*t-Math.abs(dy)*len*t*t*.25*Math.sign(dy)*curl])}
  c.beginPath()
  for(let i=0;i<pts.length;i++){const [px,py]=pts[i],[qx,qy]=pts[Math.min(i+1,pts.length-1)],[ox,oy]=pts[Math.max(i-1,0)];const nx=-(qy-oy),ny=qx-ox,n=Math.hypot(nx,ny)||1,wi=wd*(1-i/10)/2;c.lineTo(px+nx/n*wi,py+ny/n*wi)}
  for(let i=pts.length-1;i>=0;i--){const [px,py]=pts[i],[qx,qy]=pts[Math.min(i+1,pts.length-1)],[ox,oy]=pts[Math.max(i-1,0)];const nx=-(qy-oy),ny=qx-ox,n=Math.hypot(nx,ny)||1,wi=wd*(1-i/10)/2;c.lineTo(px-nx/n*wi,py-ny/n*wi)}
  c.fill()
 }
 const upper=[[cx-R*.9,top-R*.18],[cx+R*.8,top-R*.22]],lower=[[cx+R*.9,bottom+R*.1],[cx-R*.8,bottom+R*.12]]
 for(const pass of [0,1]){
  blur(pass?0:R*.012)
  for(let i=0;i<(pass?420:260);i++){
   const clump=Math.floor(rand()*46)/46,t=Math.min(1,Math.max(0,clump+(rand()-.5)*.025))
   const p=curve(t,L,upper[0],upper[1],Rt)
   const shade=pass?8+rand()*14:30+rand()*20
   c.fillStyle=`rgba(${shade|0},${shade*.6|0},${shade*.5|0},${pass?.85+rand()*.15:.5})`
   lash(p.x,p.y,(t-.5)*1.5+(clump-.5)*.3,-1,R*(.16+rand()*.2)*(1.25-Math.abs(t-.5)),R*(.012+rand()*.012),1)
  }
 }
 blur(0)
 for(let i=0;i<150;i++){
  const t=rand(),p=curve(t,Rt,lower[0],lower[1],L)
  c.fillStyle=`rgba(25,14,10,${.55+rand()*.35})`
  lash(p.x,p.y,(.5-t)*1.1+(rand()-.5)*.3,1,R*(.06+rand()*.13),R*(.006+rand()*.007),-.6)
 }
 // Viñeta y gradación final.
 const vig=c.createRadialGradient(cx,cy,R*1.2,cx,cy,Math.max(w,h)*.75)
 vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(8,2,1,.75)')
 c.fillStyle=vig;c.fillRect(0,0,w,h)
}

export default function EyeMacro({chat,scene}:{chat:string,scene:RefObject<Scene|null>}){
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const stage=root.current!,canvas=stage.querySelector('canvas')!
  const $=(s:string)=>stage.querySelector<HTMLElement>(s)!,$$=(s:string)=>Array.from(stage.querySelectorAll<HTMLElement>(s))
  const pupil=$('[data-pupil]'),eye=$('[data-eye]')
  let w=0,h=0
  function layout(){
   const W=canvas.clientWidth,H=canvas.clientHeight
   if(!W||!H||(W===w&&H===h))return
   w=W;h=H
   paintEye(canvas,w,h)
   const g=geometry(w,h),size=g.R*2*.27*1.08
   gsap.set(pupil,{left:g.cx-size/2,top:g.cy-size/2,width:size,height:size})
   gsap.set(eye,{transformOrigin:`${g.cx}px ${g.cy}px`})
  }
  layout()
  stage.dataset.ready='true'
  // El canvas y la pupila siempre se redibujan juntos cuando cambia el tamaño real del canvas.
  let queued=0
  const ro=new ResizeObserver(()=>{cancelAnimationFrame(queued);queued=requestAnimationFrame(layout)})
  ro.observe(canvas)
  scene.current={layout,build(tl,at){
   const zoom=()=>Math.max(w,h)/(geometry(w,h).R*.27)
   tl.to($$('[data-copy] > *'),{autoAlpha:0,y:-40,duration:.2,stagger:.025,ease:'power2.in'},at)
    .to($('[data-cue]'),{autoAlpha:0,duration:.1},at)
    // La pupila se dilata y la cámara entra en ella.
    .fromTo(pupil,{autoAlpha:0},{autoAlpha:1,duration:.06,ease:'none'},at+.02)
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
  return ()=>{scene.current=null;cancelAnimationFrame(queued);ro.disconnect()}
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
  <div className="em-cue" data-cue aria-hidden><span/>Baja y descubre</div>
 </div>
}

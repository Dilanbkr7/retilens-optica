/*
 Iris dibujado por código (sin fotos de terceros): estroma en haces ondulados,
 collarete en zigzag, criptas, surcos de contracción, borde pupilar y anillo
 limbal. La semilla es fija, así el ojo es siempre el mismo.
*/
function seeded(seed:number){return ()=>(seed=(seed*16807)%2147483647)/2147483647}

/** Dibuja el iris en un canvas cuadrado y lo devuelve. `size` en píxeles. */
export function paintIris(size:number,{pupil=.27}:{pupil?:number}={}){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const c=canvas.getContext('2d')!,r=size/2,rand=seeded(11),k=size/1000
 c.translate(r,r)
 const disc=()=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2)}
 // Base: centro ámbar (heterocromía central) que se abre a azul petróleo.
 const base=c.createRadialGradient(0,0,r*pupil*.9,0,0,r)
 base.addColorStop(0,'#4a2508');base.addColorStop(.16,'#c07a22');base.addColorStop(.3,'#a8843f')
 base.addColorStop(.42,'#4f7d6b');base.addColorStop(.62,'#2f6a86');base.addColorStop(.84,'#1d4a6a');base.addColorStop(1,'#0a1824')
 c.fillStyle=base;disc();c.fill()
 c.save();disc();c.clip()
 // Manchas suaves de color en el estroma.
 for(let i=0;i<70;i++){
  const a=rand()*Math.PI*2,d=r*(.35+rand()*.55),s=r*(.05+rand()*.12)
  const g=c.createRadialGradient(Math.cos(a)*d,Math.sin(a)*d,0,Math.cos(a)*d,Math.sin(a)*d,s)
  const warm=d<r*.5||rand()>.8
  g.addColorStop(0,warm?'rgba(214,150,60,.22)':rand()>.5?'rgba(120,190,210,.18)':'rgba(5,20,30,.25)');g.addColorStop(1,'rgba(0,0,0,0)')
  c.fillStyle=g;c.fillRect(-r,-r,size,size)
 }
 // Haces de fibras: trazos radiales ondulados, finos, claros y oscuros.
 for(let i=0;i<7000;i++){
  const a=rand()*Math.PI*2,r0=r*(pupil*1.02+rand()*.1),r1=r*(.5+rand()*.48),wob=(rand()-.5)*.08
  const light=rand()>.42,warm=r1<r*.62&&rand()>.4
  c.strokeStyle=light?(warm?`rgba(255,${190+rand()*50|0},${110+rand()*60|0},${.05+rand()*.12})`:`rgba(${170+rand()*70|0},${215+rand()*40|0},${225+rand()*30|0},${.04+rand()*.11})`):`rgba(3,12,18,${.06+rand()*.18})`
  c.lineWidth=(.5+rand()*2.2)*k
  const m=(r0+r1)/2
  c.beginPath();c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0)
  c.bezierCurveTo(Math.cos(a+wob)*m*.8,Math.sin(a+wob)*m*.8,Math.cos(a-wob)*m*1.2,Math.sin(a-wob)*m*1.2,Math.cos(a+wob*.3)*r1,Math.sin(a+wob*.3)*r1);c.stroke()
 }
 // Collarete en zigzag, claro y en relieve.
 for(let ring=0;ring<4;ring++){
  c.lineWidth=(7-ring*1.4)*k;c.strokeStyle=ring%2?`rgba(40,20,5,.25)`:`rgba(250,200,120,${.32-ring*.06})`;c.beginPath()
  for(let i=0;i<=180;i++){const a=i/180*Math.PI*2,rr=r*(.47+ring*.012+Math.sin(a*14)*.02+Math.sin(a*5+1)*.015+(rand()-.5)*.012);c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}
  c.closePath();c.stroke()
 }
 // Criptas (huecos del estroma) con borde claro.
 for(let i=0;i<40;i++){
  const a=rand()*Math.PI*2,d=r*(.5+rand()*.34),s=r*(.005+rand()*.014)
  const g=c.createRadialGradient(Math.cos(a)*d,Math.sin(a)*d,0,Math.cos(a)*d,Math.sin(a)*d,s*2.6)
  g.addColorStop(0,`rgba(2,10,16,${.25+rand()*.25})`);g.addColorStop(1,'rgba(2,10,16,0)')
  c.fillStyle=g;c.beginPath();c.ellipse(Math.cos(a)*d,Math.sin(a)*d,s*2.6,s,a,0,Math.PI*2);c.fill()
 }
 // Surcos de contracción (anillos rotos cerca del borde).
 for(let i=0;i<6;i++){
  const rr=r*(.7+i*.045),a0=rand()*Math.PI*2
  c.strokeStyle=`rgba(2,10,16,${.18+rand()*.12})`;c.lineWidth=(1.5+rand()*2)*k
  c.beginPath();c.arc(0,0,rr,a0,a0+Math.PI*(.5+rand()));c.stroke()
 }
 // Grano fino.
 for(let i=0;i<9000;i++){const a=rand()*Math.PI*2,d=Math.sqrt(rand())*r;c.fillStyle=rand()>.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.08)';c.fillRect(Math.cos(a)*d,Math.sin(a)*d,1.4*k,1.4*k)}
 c.restore()
 // Anillo limbal oscuro y borde suave.
 const limb=c.createRadialGradient(0,0,r*.78,0,0,r)
 limb.addColorStop(0,'rgba(3,8,14,0)');limb.addColorStop(.6,'rgba(3,8,14,.75)');limb.addColorStop(.92,'rgba(3,8,14,.9)');limb.addColorStop(1,'rgba(3,8,14,0)')
 c.fillStyle=limb;disc();c.fill()
 // Borde pupilar (ruff) y pupila.
 c.strokeStyle='rgba(70,30,8,.9)';c.lineWidth=r*.03
 c.beginPath();for(let i=0;i<=90;i++){const a=i/90*Math.PI*2,rr=r*pupil*(1.05+Math.sin(a*23)*.012);c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)};c.closePath();c.stroke()
 const p=c.createRadialGradient(0,0,r*pupil*.6,0,0,r*pupil*1.06)
 p.addColorStop(0,'#000');p.addColorStop(.9,'#010203');p.addColorStop(1,'rgba(1,2,3,0)')
 c.fillStyle=p;c.beginPath();c.arc(0,0,r*pupil*1.06,0,Math.PI*2);c.fill()
 // Volumen: la mitad de abajo recibe más luz, el borde superior se oscurece.
 const vol=c.createLinearGradient(0,-r,0,r)
 vol.addColorStop(0,'rgba(0,0,0,.35)');vol.addColorStop(.45,'rgba(0,0,0,0)');vol.addColorStop(1,'rgba(255,255,255,.06)')
 c.fillStyle=vol;disc();c.fill()
 return canvas
}

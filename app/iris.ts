/*
 Iris dibujado por código (sin fotos de terceros): fibras radiales, collarete,
 criptas y anillo limbal. La semilla es fija, así el ojo es siempre el mismo.
*/
function seeded(seed:number){return ()=>(seed=(seed*16807)%2147483647)/2147483647}

/** Dibuja el iris en un canvas cuadrado y lo devuelve. `size` en píxeles. */
export function paintIris(size:number,{pupil=.27}:{pupil?:number}={}){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const c=canvas.getContext('2d')!,r=size/2,rand=seeded(11)
 c.translate(r,r)
 const base=c.createRadialGradient(0,0,r*pupil*.9,0,0,r)
 base.addColorStop(0,'#3a1f08');base.addColorStop(.2,'#b97a26');base.addColorStop(.34,'#9a7a3a')
 base.addColorStop(.5,'#3f7469');base.addColorStop(.74,'#2b5f78');base.addColorStop(.9,'#1b3a52');base.addColorStop(1,'#08121c')
 c.fillStyle=base;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
 // Fibras: trazos radiales ondulados, claros y oscuros.
 for(let i=0;i<2600;i++){
  const a=rand()*Math.PI*2,r0=r*(pupil+rand()*.08),r1=r*(.55+rand()*.42),wob=(rand()-.5)*.06
  const light=rand()>.5
  c.strokeStyle=light?`rgba(${190+rand()*60|0},${200+rand()*55|0},${170+rand()*60|0},${.05+rand()*.12})`:`rgba(5,15,22,${.08+rand()*.2})`
  c.lineWidth=.4+rand()*1.6*(size/1200)
  c.beginPath();c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0)
  const mid=(r0+r1)/2
  c.quadraticCurveTo(Math.cos(a+wob)*mid,Math.sin(a+wob)*mid,Math.cos(a+wob*.4)*r1,Math.sin(a+wob*.4)*r1);c.stroke()
 }
 // Collarete: anillo irregular claro alrededor de la pupila.
 c.lineWidth=size*.006
 for(let k=0;k<3;k++){
  c.strokeStyle=`rgba(236,180,90,${.22-k*.05})`;c.beginPath()
  for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,rr=r*(.43+k*.02+Math.sin(a*9+k)*.025+(rand()-.5)*.02);c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}
  c.closePath();c.stroke()
 }
 // Criptas.
 for(let i=0;i<60;i++){
  const a=rand()*Math.PI*2,d=r*(.45+rand()*.4),s=r*(.01+rand()*.03)
  c.fillStyle=`rgba(4,12,18,${.15+rand()*.25})`;c.beginPath();c.ellipse(Math.cos(a)*d,Math.sin(a)*d,s*2.2,s,a,0,Math.PI*2);c.fill()
 }
 // Anillo limbal oscuro y borde suave.
 const limb=c.createRadialGradient(0,0,r*.82,0,0,r)
 limb.addColorStop(0,'rgba(4,10,16,0)');limb.addColorStop(.7,'rgba(4,10,16,.65)');limb.addColorStop(1,'rgba(4,10,16,0)')
 c.fillStyle=limb;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
 // Pupila.
 const p=c.createRadialGradient(0,0,r*pupil*.6,0,0,r*pupil*1.08)
 p.addColorStop(0,'#000');p.addColorStop(.85,'#020304');p.addColorStop(1,'rgba(2,3,4,0)')
 c.fillStyle=p;c.beginPath();c.arc(0,0,r*pupil*1.08,0,Math.PI*2);c.fill()
 return canvas
}

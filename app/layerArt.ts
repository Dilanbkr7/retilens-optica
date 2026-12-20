import {paintIris} from './iris'

/*
 Las 7 capas del despiece, pintadas en canvas (vidrio, gel, tejido) con luz,
 volumen y sombra horneada. Todo por código: sin fotos de terceros.
 Cada pintor recibe el contexto y el tamaño (w, h) del lienzo.
*/
type Painter=(c:CanvasRenderingContext2D,w:number,h:number)=>void
function seeded(seed:number){return ()=>(seed=(seed*16807)%2147483647)/2147483647}

const shadow=(c:CanvasRenderingContext2D,w:number,h:number,y=.9,sx=.42,sy=.06,a=.55)=>{
 const g=c.createRadialGradient(w/2,h*y,0,w/2,h*y,w*sx)
 g.addColorStop(0,`rgba(0,6,14,${a})`);g.addColorStop(1,'rgba(0,6,14,0)')
 c.save();c.translate(w/2,h*y);c.scale(1,sy/sx);c.translate(-w/2,-h*y);c.fillStyle=g;c.fillRect(0,0,w,h);c.restore()
}
const glint=(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,rot:number,a=.9)=>{
 c.save();c.translate(x,y);c.rotate(rot);c.scale(1,ry/rx)
 const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.5,`rgba(255,255,255,${a*.35})`);g.addColorStop(1,'rgba(255,255,255,0)')
 c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,Math.PI*2);c.fill();c.restore()
}
/** Cúpula de vidrio vista de lado (película lagrimal y córnea). */
function dome(c:CanvasRenderingContext2D,w:number,h:number,thick:number,tint:[number,number,number],edge:number){
 const L=w*.08,Rr=w*.92,base=h*.9,top=-h*.2
 const outer=new Path2D(),inner=new Path2D()
 outer.moveTo(L,base);outer.bezierCurveTo(w*.22,top,w*.78,top,Rr,base)
 inner.moveTo(Rr,base);inner.bezierCurveTo(w*.76,top+thick*1.25,w*.24,top+thick*1.25,L,base)
 const body=new Path2D();body.addPath(outer);body.lineTo(Rr,base);body.addPath(inner);body.closePath()
 const shape=new Path2D();shape.moveTo(L,base);shape.bezierCurveTo(w*.22,top,w*.78,top,Rr,base);shape.bezierCurveTo(w*.76,top+thick*1.25,w*.24,top+thick*1.25,L,base);shape.closePath()
 const [r,g,b]=tint
 const fill=c.createLinearGradient(0,top,0,base)
 fill.addColorStop(0,`rgba(${r},${g},${b},.55)`);fill.addColorStop(.6,`rgba(${r},${g},${b},.2)`);fill.addColorStop(1,`rgba(${r},${g},${b},.45)`)
 c.fillStyle=fill;c.fill(shape)
 // Fresnel: bordes brillantes, centro transparente.
 c.lineWidth=edge;c.strokeStyle='rgba(235,252,255,.95)';c.stroke(outer)
 c.lineWidth=edge*.5;c.strokeStyle=`rgba(${r},${g},${b},.9)`;c.stroke(inner)
 // Brillo especular largo sobre la curva.
 c.save();c.clip(shape)
 const s=c.createLinearGradient(w*.2,0,w*.6,0);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(.5,'rgba(255,255,255,.95)');s.addColorStop(1,'rgba(255,255,255,0)')
 c.strokeStyle=s;c.lineWidth=thick*.45;c.lineCap='round'
 c.beginPath();c.moveTo(w*.2,h*.55);c.bezierCurveTo(w*.28,h*.24,w*.42,h*.14,w*.56,h*.13);c.stroke()
 c.restore()
}

export const PAINTERS:Record<string,Painter>={
 lagrima(c,w,h){
  shadow(c,w,h,.94,.4,.05,.35)
  dome(c,w,h,h*.14,[120,235,250],4)
  const rand=seeded(5)
  for(let i=0;i<9;i++){const t=.15+rand()*.7,x=w*t,y=h*(.86-Math.sin(t*Math.PI)*.68)+h*.02,s=w*(.008+rand()*.012);glint(c,x,y,s*2,s*1.6,0,.8)}
 },
 cornea(c,w,h){
  shadow(c,w,h,.94,.42,.05,.45)
  dome(c,w,h,h*.2,[170,220,255],5)
  glint(c,w*.36,h*.3,w*.05,h*.05,-.4)
 },
 iris(c,w,h){
  shadow(c,w,h,.86,.44,.07,.6)
  const cx=w/2,cy=h*.46,rx=w*.43,ry=h*.34,thick=h*.12
  // Canto del disco (grosor) con luz de borde.
  const side=c.createLinearGradient(0,cy,0,cy+ry+thick)
  side.addColorStop(0,'#0b2433');side.addColorStop(.6,'#081620');side.addColorStop(1,'#02080d')
  c.fillStyle=side;c.beginPath();c.ellipse(cx,cy+thick,rx,ry,0,0,Math.PI);c.lineTo(cx-rx,cy);c.ellipse(cx,cy,rx,ry,0,Math.PI,0,true);c.closePath();c.fill()
  c.strokeStyle='rgba(140,210,240,.35)';c.lineWidth=2;c.beginPath();c.ellipse(cx,cy+thick,rx,ry,0,.15,Math.PI-.15);c.stroke()
  // Cara del iris en perspectiva.
  const iris=paintIris(900,{pupil:.28})
  c.save();c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);c.clip()
  c.drawImage(iris,cx-rx,cy-ry,rx*2,ry*2)
  const vol=c.createLinearGradient(0,cy-ry,0,cy+ry);vol.addColorStop(0,'rgba(255,255,255,.12)');vol.addColorStop(1,'rgba(0,0,0,.35)')
  c.fillStyle=vol;c.fillRect(cx-rx,cy-ry,rx*2,ry*2);c.restore()
  c.strokeStyle='rgba(200,240,255,.55)';c.lineWidth=2.5;c.beginPath();c.ellipse(cx,cy,rx,ry,0,Math.PI*1.05,Math.PI*1.95);c.stroke()
  glint(c,cx-rx*.35,cy-ry*.45,w*.05,h*.035,-.2,.7)
 },
 cristalino(c,w,h){
  shadow(c,w,h,.92,.44,.06,.5)
  const cx=w/2,cy=h*.48
  // Cuerpo ciliar: anillo de tejido estriado alrededor.
  const rx=w*.44,ry=h*.36
  c.save();c.lineWidth=h*.11
  const ring=c.createLinearGradient(0,cy-ry,0,cy+ry);ring.addColorStop(0,'#c2453a');ring.addColorStop(.5,'#8c1f1b');ring.addColorStop(1,'#4a0b0b')
  c.strokeStyle=ring;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);c.stroke()
  const rand=seeded(9)
  c.lineWidth=1.4
  for(let i=0;i<220;i++){const a=rand()*Math.PI*2,k=.94+rand()*.12;c.strokeStyle=`rgba(${rand()>.5?255:60},${rand()>.5?150:20},${rand()>.5?140:20},.35)`;c.beginPath();c.moveTo(cx+Math.cos(a)*rx*(k-.06),cy+Math.sin(a)*ry*(k-.08));c.lineTo(cx+Math.cos(a)*rx*(k+.06),cy+Math.sin(a)*ry*(k+.08));c.stroke()}
  c.restore()
  // Zónulas: fibras finas del anillo al cristalino.
  c.strokeStyle='rgba(255,235,220,.35)';c.lineWidth=1
  for(let i=0;i<64;i++){const a=i/64*Math.PI*2;c.beginPath();c.moveTo(cx+Math.cos(a)*rx*.9,cy+Math.sin(a)*ry*.86);c.lineTo(cx+Math.cos(a)*w*.27,cy+Math.sin(a)*h*.22);c.stroke()}
  // Lente biconvexa de cristal ámbar claro.
  const lx=w*.28,ly=h*.24
  const lens=c.createRadialGradient(cx-lx*.3,cy-ly*.4,0,cx,cy,lx*1.1)
  lens.addColorStop(0,'rgba(255,255,255,.75)');lens.addColorStop(.35,'rgba(255,240,205,.32)');lens.addColorStop(.8,'rgba(230,200,150,.3)');lens.addColorStop(1,'rgba(255,245,225,.85)')
  c.fillStyle=lens;c.beginPath();c.ellipse(cx,cy,lx,ly,0,0,Math.PI*2);c.fill()
  for(let k=1;k<4;k++){c.strokeStyle=`rgba(255,230,190,${.25-k*.05})`;c.lineWidth=1.5;c.beginPath();c.ellipse(cx,cy,lx*(1-k*.2),ly*(1-k*.2),0,0,Math.PI*2);c.stroke()}
  c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2.5;c.beginPath();c.ellipse(cx,cy,lx,ly,0,Math.PI*1.1,Math.PI*1.9);c.stroke()
  glint(c,cx-lx*.4,cy-ly*.45,w*.07,h*.04,-.3)
  // Cáustica: luz enfocada debajo.
  glint(c,cx,cy+ly*.55,w*.06,h*.025,0,.5)
 },
 vitreo(c,w,h){
  shadow(c,w,h,.95,.32,.05,.55)
  const cx=w/2,cy=h*.48,r=Math.min(w*.34,h*.45)
  const body=c.createRadialGradient(cx-r*.35,cy-r*.4,r*.05,cx,cy,r)
  body.addColorStop(0,'rgba(255,255,255,.55)');body.addColorStop(.3,'rgba(190,230,255,.12)');body.addColorStop(.82,'rgba(120,190,240,.2)');body.addColorStop(1,'rgba(225,248,255,.85)')
  c.fillStyle=body;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fill()
  // Gel interior: hebras finas (cuerpos flotantes).
  const rand=seeded(21)
  c.save();c.beginPath();c.arc(cx,cy,r*.96,0,Math.PI*2);c.clip()
  for(let i=0;i<14;i++){c.strokeStyle=`rgba(255,255,255,${.08+rand()*.14})`;c.lineWidth=1+rand()*2.5;c.beginPath();let x=cx+(rand()-.5)*r*1.4,y=cy+(rand()-.5)*r*1.4;c.moveTo(x,y);for(let k=0;k<4;k++){x+= (rand()-.5)*r*.5;y+=(rand()-.5)*r*.5;c.quadraticCurveTo(x+(rand()-.5)*r*.3,y,x,y)};c.stroke()}
  // Cáustica en la base.
  const cau=c.createRadialGradient(cx+r*.2,cy+r*.62,0,cx+r*.2,cy+r*.62,r*.45);cau.addColorStop(0,'rgba(190,245,255,.5)');cau.addColorStop(1,'rgba(190,245,255,0)')
  c.fillStyle=cau;c.fillRect(cx-r,cy-r,r*2,r*2)
  c.restore()
  c.strokeStyle='rgba(235,252,255,.7)';c.lineWidth=2;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke()
  glint(c,cx-r*.42,cy-r*.5,r*.32,r*.15,-.6)
  glint(c,cx+r*.5,cy+r*.45,r*.06,r*.04,0,.7)
 },
 retina(c,w,h){bowl(c,w,h,'retina')},
 esclera(c,w,h){bowl(c,w,h,'esclera')},
}

/** Cuenco visto desde arriba en ángulo: la retina (fondo de ojo) o la esclera. */
function bowl(c:CanvasRenderingContext2D,w:number,h:number,kind:'retina'|'esclera'){
 const retina=kind==='retina',rand=seeded(retina?31:41)
 shadow(c,w,h,.93,.36,.05,.55)
 const cx=w/2,rimY=h*.2,rx=w*.45,ry=h*.13,depth=h*.62
 // Exterior del cuenco.
 const outer=new Path2D()
 outer.moveTo(cx-rx,rimY);outer.bezierCurveTo(cx-rx,rimY+depth*1.1,cx+rx,rimY+depth*1.1,cx+rx,rimY);outer.ellipse(cx,rimY,rx,ry,0,0,Math.PI);outer.closePath()
 const skin=c.createLinearGradient(cx-rx,0,cx+rx,0)
 if(retina){skin.addColorStop(0,'#5e140b');skin.addColorStop(.35,'#d0552a');skin.addColorStop(.6,'#e9773d');skin.addColorStop(1,'#4d0f08')}
 else{skin.addColorStop(0,'#8e9aa6');skin.addColorStop(.35,'#f3f5f7');skin.addColorStop(.6,'#ffffff');skin.addColorStop(1,'#7d8995')}
 c.fillStyle=skin;c.fill(outer)
 // Vasos o venitas en la cara exterior.
 c.save();c.clip(outer)
 for(let i=0;i<(retina?18:12);i++){
  c.strokeStyle=retina?`rgba(90,10,5,${.3+rand()*.3})`:`rgba(190,70,70,${.12+rand()*.15})`;c.lineWidth=retina?1.5+rand()*2:1+rand()
  let x=cx+(rand()-.5)*rx*1.6,y=rimY+ry+rand()*depth*.6;c.beginPath();c.moveTo(x,y)
  for(let k=0;k<5;k++){x+=(rand()-.5)*w*.06;y+=h*.04+rand()*h*.04;c.lineTo(x,y)};c.stroke()
 }
 const sh=c.createLinearGradient(0,rimY,0,rimY+depth);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.35)')
 c.fillStyle=sh;c.fillRect(0,0,w,h);c.restore()
 // Interior visible: fondo de ojo (retina) o cara interna blanca.
 c.save();c.beginPath();c.ellipse(cx,rimY,rx*.96,ry*.86,0,0,Math.PI*2);c.clip()
 const inner=c.createRadialGradient(cx+rx*.15,rimY,0,cx,rimY,rx)
 if(retina){inner.addColorStop(0,'#f3a25c');inner.addColorStop(.5,'#d85a2b');inner.addColorStop(1,'#7a1d0e')}
 else{inner.addColorStop(0,'#d9dee4');inner.addColorStop(1,'#8f9aa5')}
 c.fillStyle=inner;c.fillRect(cx-rx,rimY-ry,rx*2,ry*2)
 if(retina){
  const dx=cx+rx*.22,dy=rimY
  c.strokeStyle='rgba(120,12,8,.85)';c.lineCap='round'
  for(let i=0;i<8;i++){let a=(i/8)*Math.PI*2+rand()*.4,x=dx,y=dy;c.lineWidth=3;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){a+=(rand()-.5)*.5;x+=Math.cos(a)*rx*.1;y+=Math.sin(a)*ry*.22;c.lineTo(x,y);c.lineWidth=Math.max(.8,3-k*.4)};c.stroke()}
  const disc=c.createRadialGradient(dx,dy,0,dx,dy,rx*.07);disc.addColorStop(0,'#fff6dc');disc.addColorStop(.7,'#ffd79a');disc.addColorStop(1,'rgba(255,200,140,0)')
  c.fillStyle=disc;c.beginPath();c.ellipse(dx,dy,rx*.07,ry*.3,0,0,Math.PI*2);c.fill()
  c.fillStyle='rgba(70,10,4,.6)';c.beginPath();c.ellipse(cx-rx*.2,rimY+ry*.05,rx*.05,ry*.2,0,0,Math.PI*2);c.fill()
 }
 const lip=c.createLinearGradient(0,rimY-ry,0,rimY+ry);lip.addColorStop(0,'rgba(0,0,0,.45)');lip.addColorStop(.5,'rgba(0,0,0,0)')
 c.fillStyle=lip;c.fillRect(cx-rx,rimY-ry,rx*2,ry*2);c.restore()
 // Borde del cuenco con luz.
 c.strokeStyle=retina?'rgba(255,200,160,.85)':'rgba(255,255,255,.95)';c.lineWidth=3;c.beginPath();c.ellipse(cx,rimY,rx,ry,0,0,Math.PI*2);c.stroke()
 // Nervio óptico.
 const nx=cx+rx*.08,ny=rimY+depth*.82
 const nerve=c.createLinearGradient(nx-w*.025,0,nx+w*.025,0);nerve.addColorStop(0,retina?'#7a2a12':'#8f9aa5');nerve.addColorStop(.5,retina?'#e88a4e':'#eef1f4');nerve.addColorStop(1,retina?'#6a200c':'#7d8995')
 c.fillStyle=nerve;c.beginPath();c.roundRect(nx-w*.025,ny-h*.04,w*.05,h*.2,w*.02);c.fill()
 glint(c,cx-rx*.55,rimY+depth*.35,w*.05,h*.1,.5,.45)
}

/** Pinta una capa en su canvas a una resolución fija (el CSS la escala). */
export function paintLayer(canvas:HTMLCanvasElement,id:string,ratio:number){
 const w=900,h=Math.round(900*ratio)
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')!
 c.clearRect(0,0,w,h);PAINTERS[id]?.(c,w,h)
}

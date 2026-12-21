'use client'
import {useEffect,useRef} from 'react'

/*
 Fondo de ondas de color que fluyen (WebGL).
 Un único shader pinta ondas suaves en la gama azul → cian de la marca. Se
 dibuja a baja resolución (≈40 %) y el navegador lo estira: las ondas son
 suaves, así que no se nota y la GPU apenas trabaja. Solo anima mientras se
 ve; con "reducir movimiento" queda un cuadro fijo. Sin WebGL queda el
 degradado CSS de .waves-canvas.
*/
const VERT='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG=`precision mediump float;
uniform vec2 r;uniform float t;
void main(){
 vec2 uv=gl_FragCoord.xy/r;
 vec2 q=vec2(uv.x*r.x/r.y,uv.y);
 // Deformación lenta: las ondas se doblan y respiran.
 q.y+=.16*sin(q.x*1.5+t*.32)+.07*sin(q.x*3.3-t*.47);
 q.x+=.10*sin(q.y*2.1+t*.25);
 float w1=sin(q.y*4.6+q.x*1.1+t*.55);
 float w2=sin(q.y*8.2-q.x*1.9-t*.42+w1*.9);
 float w3=sin((q.x+q.y)*2.6+t*.28);
 float v=w1*.5+w2*.3+w3*.2;
 float b=smoothstep(-.85,.95,v);
 vec3 deep=vec3(.0,.015,.06),navy=vec3(.012,.07,.24),blue=vec3(.0,.24,.70),cyan=vec3(.0,.66,.92);
 vec3 c=mix(deep,navy,smoothstep(.0,.42,b));
 c=mix(c,blue,smoothstep(.42,.8,b));
 c=mix(c,cyan,smoothstep(.84,1.,b)*.6);
 // Crestas: un brillo fino sobre cada onda.
 c+=vec3(.15,.55,1.)*exp(-abs(w2)*12.)*.16*b;
 // Centro algo más oscuro para que las letras resalten.
 c*=.84+.26*smoothstep(1.25,.15,length(uv-vec2(.5,.48)));
 gl_FragColor=vec4(c,1.);
}`

export default function ShaderWaves({scale=.4}:{scale?:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const c=ref.current!
  const gl=c.getContext('webgl',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'low-power'})
  if(!gl)return
  const sh=(type:number,src:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);return s}
  const prog=gl.createProgram()!
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,VERT));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(prog)
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
  const uR=gl.getUniformLocation(prog,'r'),uT=gl.getUniformLocation(prog,'t')
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  let raf=0,on=false
  const t0=performance.now()-20000
  function size(){
   const w=Math.max(64,Math.round(c.clientWidth*scale)),h=Math.max(64,Math.round(c.clientHeight*scale))
   if(c.width!==w||c.height!==h){c.width=w;c.height=h;gl!.viewport(0,0,w,h)}
  }
  function draw(now:number){
   size()
   gl!.uniform2f(uR,c.width,c.height);gl!.uniform1f(uT,(now-t0)/1000)
   gl!.drawArrays(gl!.TRIANGLES,0,3)
   if(on&&!still)raf=requestAnimationFrame(draw)
  }
  c.classList.add('gl')
  draw(performance.now())
  const io=new IntersectionObserver(([e])=>{
   on=e.isIntersecting;cancelAnimationFrame(raf)
   if(on&&!still)raf=requestAnimationFrame(draw)
  })
  io.observe(c)
  const onResize=()=>{if(!on||still)draw(performance.now())}
  addEventListener('resize',onResize)
  return ()=>{io.disconnect();cancelAnimationFrame(raf);removeEventListener('resize',onResize)}
 },[scale])
 return <canvas ref={ref} className="waves-canvas" aria-hidden/>
}

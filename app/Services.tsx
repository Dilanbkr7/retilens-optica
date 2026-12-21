import type {ReactNode,CSSProperties} from 'react'
import {services,whatsapp} from './catalog'

/*
 Servicios, sin pantallas fijas: cuatro grupos, cada uno con su color, su
 imagen y sus servicios en tarjetas con el botón de WhatsApp de ese servicio.
 Cada tarjeta tiene id `s-<servicio>` para los enlaces del despiece y de campaña.
*/
type Group={id:string,name:string,line:string,tone:string,ids:string[],visual:ReactNode}

const photo=(src:string,alt:string,pos='50% 50%')=><img src={src} alt={alt} loading="lazy" style={{objectPosition:pos}}/>

const GLASSES=<svg viewBox="0 0 320 240" role="img" aria-label="Lentes con lunas graduadas">
 <defs><linearGradient id="sv-l" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".9"/><stop offset=".5" stopColor="#9fe9ff" stopOpacity=".35"/><stop offset="1" stopColor="#0a5cff" stopOpacity=".55"/></linearGradient></defs>
 <rect width="320" height="240" fill="#071d3a"/>
 <circle cx="250" cy="50" r="90" fill="#00c8ff" opacity=".35"/>
 <g transform="translate(20 86)">
  <rect x="8" y="8" width="120" height="84" rx="32" fill="url(#sv-l)" stroke="#dff4ff" strokeWidth="10"/>
  <rect x="152" y="8" width="120" height="84" rx="32" fill="url(#sv-l)" stroke="#dff4ff" strokeWidth="10"/>
  <path d="M128 40 Q140 26 152 40" fill="none" stroke="#dff4ff" strokeWidth="9" strokeLinecap="round"/>
  <path d="M26 30 Q56 16 88 22 M170 30 Q200 16 232 22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8"/>
 </g>
</svg>

export const GROUPS:Group[]=[
 {id:'contacto',name:'Lentes de contacto',tone:'#00e1ff',ids:['contacto','esclerales','multifocales','cuidado'],
  line:'Adaptamos el lente a tu córnea, desde lentes blandos hasta esclerales, y te enseñamos a usarlo.',
  visual:photo('/colocar.webp','Práctica de colocación frente al espejo del consultorio','50% 22%')},
 {id:'salud',name:'Salud visual',tone:'#00a8ff',ids:['examen','lagrimal','miopia'],
  line:'Revisamos cómo ves y cómo está la superficie de tu ojo, y seguimos tu graduación en el tiempo.',
  visual:photo('/lagrima.webp','Evaluación con tira de medición lagrimal','55% 30%')},
 {id:'optica',name:'Lentes y monturas',tone:'#1a73ff',ids:['progresivos','fotocromaticos','armazones'],
  line:'Lunas y armazones elegidos según tu receta y lo que haces cada día.',
  visual:GLASSES},
 {id:'terapia',name:'Terapia y rehabilitación',tone:'#2f3dff',ids:['terapia','rehabilitacion','protesis'],
  line:'Acompañamiento cuando tu visión necesita entrenamiento, apoyos o una adaptación especial.',
  visual:photo('/practica.webp','Práctica con el espejo de mesa')},
]

const find=(id:string)=>services.find(s=>s[0]===id)!

function Arrow(){return <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" style={{transform:'rotate(-45deg)'}}><path stroke="currentColor" strokeWidth="1.8" d="M3 12h17m-7-7 7 7-7 7"/></svg>}

export default function Services({refCode,active}:{refCode:string,active:string}){
 return <section className="sv" id="servicios" aria-labelledby="sv-title">
  <div className="sv-head" data-reveal>
   <small><span className="dot"/> Servicios</small>
   <h2 id="sv-title">Todo lo que hacemos<br/><em>por tus ojos.</em></h2>
   <p>Elige un grupo y consulta por WhatsApp el servicio que necesitas. Te respondemos con horarios y el valor de la consulta.</p>
  </div>
  <nav className="sv-index" aria-label="Grupos de servicios">
   {GROUPS.map((g,i)=><a key={g.id} href={'#g-'+g.id} style={{'--tone':g.tone} as CSSProperties}><b>0{i+1}</b>{g.name}</a>)}
  </nav>
  {GROUPS.map((g,i)=><div key={g.id} id={'g-'+g.id} className="sv-group" style={{'--tone':g.tone} as CSSProperties}>
   <div className="sv-intro" data-reveal>
    <span className="sv-num" data-num>0{i+1}</span>
    <h3>{g.name}</h3>
    <p>{g.line}</p>
    <div className="sv-visual" data-wipe>{g.visual}</div>
   </div>
   <ul className="sv-list">
    {g.ids.map(id=>{const [,name,desc]=find(id);return <li key={id} id={'s-'+id} className="sv-card" data-reveal data-active={active===name?'':undefined}>
     <h4>{name}</h4>
     <p>{desc}</p>
     <a className="sv-ask" href={whatsapp(refCode,name)}>Consultar por WhatsApp <Arrow/></a>
    </li>})}
   </ul>
  </div>)}
 </section>
}

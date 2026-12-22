import type {ReactNode,CSSProperties} from 'react'
import {services,whatsapp} from './catalog'
import WaIcon from './WaIcon'
import ReflectiveCard from './ReflectiveCard'

/*
 Servicios, sin pantallas fijas: cuatro grupos, cada uno con su color, su
 imagen y sus servicios en tarjetas minimal (ícono, nombre, texto y WhatsApp).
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


// Íconos de línea, uno por servicio (24 × 24, trazo fino).
const I=(d:ReactNode)=><svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
const ICONS:Record<string,ReactNode>={
 contacto:I(<><path d="M3 15c0-5 4-9 9-9s9 4 9 9"/><path d="M3 15c3 2 15 2 18 0"/><path d="M8 9.5c1.2-.9 2.5-1.3 4-1.3"/></>),
 esclerales:I(<><path d="M2 16c0-6.5 4.5-11 10-11s10 4.5 10 11"/><path d="M2 16c4 2.4 16 2.4 20 0"/><circle cx="12" cy="12" r="2.5"/></>),
 multifocales:I(<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/></>),
 examen:I(<><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3.2"/></>),
 lagrimal:I(<><path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11Z"/><path d="M9.5 14.5a2.6 2.6 0 0 0 2.5 2.5"/></>),
 miopia:I(<><path d="M3 20h18"/><path d="M4 16l5-5 4 3 7-7"/><path d="M16 7h4v4"/></>),
 terapia:I(<><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/></>),
 rehabilitacion:I(<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 6 6"/><path d="M8 10.5h5M10.5 8v5"/></>),
 protesis:I(<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M14.5 8.2l1.2-1.2"/></>),
 progresivos:I(<><rect x="2" y="8" width="8.5" height="7.5" rx="3"/><rect x="13.5" y="8" width="8.5" height="7.5" rx="3"/><path d="M10.5 11c.9-.8 2.1-.8 3 0M4 12.5h4.5M15.5 12.5H20"/></>),
 fotocromaticos:I(<><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></>),
 armazones:I(<><circle cx="6.5" cy="13" r="4"/><circle cx="17.5" cy="13" r="4"/><path d="M10.5 13c1-1 2-1 3 0M2.5 12 1.5 8M21.5 12l1-4"/></>),
 cuidado:I(<><rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="7" cy="12" r="2.6"/><circle cx="17" cy="12" r="2.6"/></>),
}

const find=(id:string)=>services.find(s=>s[0]===id)!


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
   <div className="sv-gh" data-reveal>
    <div className="sv-thumb">{g.visual}</div>
    <div className="sv-gtext">
     <span className="sv-num">0{i+1}</span>
     <h3>{g.name}</h3>
     <p>{g.line}</p>
    </div>
   </div>
   <ul className="sv-list">
    {g.ids.map(id=>{const [,name,desc]=find(id);return <li key={id} id={'s-'+id} className="sv-item" data-rise data-active={active===name?'':undefined}>
     {/* Tarjeta de metal reflectivo (React Bits); la línea del borde avanza con el scroll. */}
     <ReflectiveCard width="100%" height="100%" radius={20} tint="#5a9bff" metalness={1} roughness={0.45}
      blurStrength={7} shine={1} glare={0.5} warp={0.65} warpScale={1.05} tiltStrength={8}>
      <span className="sv-trace" aria-hidden/>
      <div className="sv-card">
       <span className="sv-ico">{ICONS[id]}</span>
       <h4>{name}</h4>
       <p>{desc}</p>
       <a className="sv-ask" href={whatsapp(refCode,name)}><WaIcon size={16}/>Consultar</a>
      </div>
     </ReflectiveCard>
    </li>})}
   </ul>
  </div>)}
 </section>
}

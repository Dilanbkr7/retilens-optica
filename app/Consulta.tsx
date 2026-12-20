import {photos} from './catalog'

/* En consulta: tres pasos con fotos reales del consultorio. */
const STEPS:[number,string,string][]=[
 [4,'Evaluación lagrimal','Según tu caso, revisamos la superficie ocular y la película lagrimal.'],
 [2,'Preparación','Conoce el lente que vas a usar y resuelve tus dudas sobre su manejo.'],
 [3,'Práctica guiada','Practica frente al espejo cómo colocar y retirar tus lentes de contacto.'],
]

export default function Consulta(){
 return <section id="consulta" className="cs" aria-labelledby="cs-title">
  <small><span className="dot"/> En consulta</small>
  <h2 id="cs-title">De la prueba <em>a la práctica.</em></h2>
  <ol className="cs-steps">{STEPS.map(([n,title,text],i)=><li key={n} data-reveal>
   <div className="cs-photo" data-wipe><img loading="lazy" src={'/'+photos[n][0]+'.webp'} alt={photos[n][1]}/><span>Paso {i+1}</span></div>
   <h3>{title}</h3><p>{text}</p>
  </li>)}</ol>
 </section>
}

import {services} from './catalog'

type ServiceId = typeof services[number][0]

/** Los 13 servicios del catálogo, agrupados en los cuatro mundos de la sección 2.5D. */
export type Group = {
 id:string
 title:[string,string]
 text:string
 /** Foto dentro del lente y punto que se mantiene a la vista. */
 photo:{src:string,alt:string,focus:string}
 /** Íconos del logo que flotan alrededor del lente. */
 icons:string[]
 accent:string
 items:ServiceId[]
}

export const groups:Group[]=[
 {
  id:'contacto',title:['Lentes de','contacto'],
  text:'Adaptamos el lente a tu ojo y te enseñamos a colocarlo y retirarlo con confianza.',
  photo:{src:'/colocar.webp',alt:'Práctica de colocación del lente frente al espejo',focus:'50% 24%'},
  icons:['contacto','esclerales'],accent:'#3ee6d6',
  items:['contacto','esclerales','multifocales','cuidado']
 },
 {
  id:'salud',title:['Salud','visual'],
  text:'Examen de la visión, película lagrimal y seguimiento de la miopía con tus mediciones.',
  photo:{src:'/lagrima.webp',alt:'Evaluación con tira de medición lagrimal',focus:'52% 30%'},
  icons:['miopia'],accent:'#56b8ff',
  items:['examen','lagrimal','miopia']
 },
 {
  id:'optica',title:['Óptica y','monturas'],
  text:'Progresivos, fotocromáticos, armazones y lunas elegidos según tu receta y tu día.',
  photo:{src:'/mesa.webp',alt:'Una persona prepara sus lentes en la mesa de consulta',focus:'50% 30%'},
  icons:[],accent:'#8fa8ff',
  items:['progresivos','fotocromaticos','armazones']
 },
 {
  id:'terapia',title:['Terapia y','rehabilitación'],
  text:'Enfoque, coordinación de los ojos, apoyos visuales y prótesis oculares, con atención privada.',
  photo:{src:'/hero/buho-640.webp',alt:'',focus:'50% 50%'},
  icons:['terapia','rehabilitacion','protesis'],accent:'#b593ff',
  items:['terapia','rehabilitacion','protesis']
 }
]

export const serviceName=(id:ServiceId)=>services.find(row=>row[0]===id)![1]

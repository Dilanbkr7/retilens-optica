/*
 Lo que dice el búho en cada parada y dónde se para.
 x, y: posición del búho en % de la pantalla (escritorio y celular).
 side: lado hacia donde abre el globo de texto.
*/
export type Beat={id:string,text:string,x:number,y:number,mx:number,my:number,side:'left'|'right',mside?:'left'|'right'}

export const BEATS:Beat[]=[
 // Sección 1 · El ojo
 {id:'hola',text:'¡Hola! Soy el búho de Retilens. Te voy a mostrar tus ojos por dentro.',x:78,y:26,mx:78,my:18,side:'left'},
 {id:'entrar',text:'Entremos por la pupila…',x:16,y:68,mx:18,my:78,side:'right'},
 // Sección 2 · Las capas del ojo
 {id:'capas',text:'Tu ojo tiene capas. Cada una se cuida distinto.',x:14,y:74,mx:14,my:84,side:'right'},
 {id:'cornea',text:'Lágrima y córnea: si hay ojo seco o queratocono, evaluamos la superficie y adaptamos lentes esclerales.',x:73,y:72,mx:14,my:84,side:'right'},
 {id:'iris',text:'Iris y pupila: con el examen visual vemos cómo enfocas de cerca y de lejos.',x:73,y:46,mx:14,my:84,side:'right'},
 {id:'cristalino',text:'Cristalino: con los años pierde flexibilidad. Ahí entran los progresivos y el contacto multifocal.',x:27,y:46,mx:14,my:84,side:'left',mside:'right'},
 {id:'vitreo',text:'Si el ojo crece de más aparece la miopía. Hacemos su control y seguimiento.',x:73,y:46,mx:14,my:84,side:'right'},
 {id:'retina',text:'Retina y esclera: rehabilitación visual y prótesis oculares, con atención privada.',x:73,y:74,mx:14,my:84,side:'right'},
 // Sección 3 · A través del lente
 {id:'borroso',text:'¿Así ves las letras de lejos?',x:80,y:24,mx:76,my:16,side:'left'},
 {id:'nitido',text:'Con tu graduación exacta, todo vuelve a enfocarse.',x:50,y:17,mx:14,my:14,side:'right'},
 {id:'cita',text:'Te esperamos en Quito. ¡Escríbenos y agenda tu cita!',x:12,y:24,mx:16,my:14,side:'right'},
]

type Listener=(beat:number)=>void
let current=-1
const listeners=new Set<Listener>()
/** Las secciones avisan qué parada está activa; el búho vuela hasta ahí. */
export const guide={
 say(id:string){const n=BEATS.findIndex(b=>b.id===id);if(n<0||n===current)return;current=n;listeners.forEach(l=>l(n))},
 listen(l:Listener){listeners.add(l);if(current>=0)l(current);return ()=>{listeners.delete(l)}},
}

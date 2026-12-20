/*
 Lo que dice el búho en cada parada del hero y dónde se para.
 x, y: posición del búho en % de la pantalla (escritorio y celular).
 side: lado hacia donde abre el globo de texto.
*/
export type Beat={id:string,text:string,x:number,y:number,mx:number,my:number,side:'left'|'right',mside?:'left'|'right'}

export const BEATS:Beat[]=[
 // Escena 1 · El ojo
 {id:'hola',text:'Soy el búho de Retilens. Baja y entra a tu ojo.',x:80,y:24,mx:82,my:15,side:'left'},
 // Escena 2 · Capa por capa
 {id:'capas',text:'Tu ojo tiene capas. Cada una se cuida distinto.',x:14,y:74,mx:14,my:86,side:'right'},
 {id:'abierto',text:'Toca una capa para ver su servicio.',x:88,y:84,mx:14,my:93,side:'left',mside:'right'},
]

type Listener=(beat:number)=>void
let current=-1
const listeners=new Set<Listener>()
/** El hero avisa qué parada está activa; el búho vuela hasta ahí. -1 lo esconde. */
export const guide={
 say(id:string){const n=BEATS.findIndex(b=>b.id===id);if(n<0||n===current)return;current=n;listeners.forEach(l=>l(n))},
 hide(){if(current<0)return;current=-1;listeners.forEach(l=>l(-1))},
 listen(l:Listener){listeners.add(l);if(current>=0)l(current);return ()=>{listeners.delete(l)}},
}

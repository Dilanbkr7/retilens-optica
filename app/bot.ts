import {services,business} from './catalog'

/*
 Cerebro del chat. Responde solo con lo que está en app/catalog.ts: servicios,
 dirección, teléfono y formas de pago. Lo que no está ahí (precios, horarios,
 seguros…) no se inventa: se dice y se ofrece WhatsApp. No diagnostica: invita a una valoración.
 No usa servicios externos ni guarda la conversación.
*/
export type ServiceId=typeof services[number][0]
/** Qué se quiere pedir en el mensaje de WhatsApp. */
export type Intent='info'|'precio'|'horario'|'precio y horario'|'cita'|'promo'|'seguro'|'pago'|'molestia'
/** go: baja a la tarjeta del servicio. ask: escribe por la persona. */
export type Action={kind:'whatsapp'|'call'|'maps'}|{kind:'go',id:ServiceId}|{kind:'ask',label:string}
export type Reply={text:string,actions:Action[],topic?:ServiceId,intent?:Intent}

const WA:Action={kind:'whatsapp'},CALL:Action={kind:'call'},MAPS:Action={kind:'maps'}
const ask=(label:string):Action=>({kind:'ask',label})
export const START=['Ver servicios','¿Dónde están?','Quiero una cita','¿Qué precio tiene?']
export const HELLO='Hola, soy el asistente virtual de Retilens. Puedo contarte sobre los servicios, la ubicación y cómo pedir tu cita. ¿Qué necesitas?'

/** Minúsculas, sin tildes ni signos. */
export const plain=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()

// Molestias: no se valoran por chat, se invita a una revisión.
const SORE=/\b(rojos?|roja|irritad\w*|inflamad\w*|hinchad\w*|duele\w*|dolor|me molesta la luz|golpe|golpeo|golpearon|pelotazo|sangr\w*|cloro|quimic\w*|destellos|moscas volantes|no veo nada|secrecion|laganas?)\b/

// Palabras que llevan a cada servicio; el número es cuánto pesa la pista.
const HINTS:Record<ServiceId,[RegExp,number][]>={
 contacto:[[/\b(lentes? de contacto|lentillas?|pupilentes)\b/,3],[/\b(toric\w*|semibland\w*|esferic\w*|bland[oa]s)\b/,3],[/\b(colocar|poner|quitar|retirar)\w*\b.*\b(lentes?|lentillas?)\b/,2]],
 esclerales:[[/\b(escleral\w*|boston ?sight|queratocono|keratocono|cornea irregular|corneas irregulares)\b/,5]],
 multifocales:[[/\b(multifocal\w*|contacto (para )?(la )?presbicia)\b/,5]],
 examen:[[/\b(examen|exam\w*|medi\w* (de )?la vista|medirme|graduacion|chequeo|revis\w* (la vista|los ojos)|optometr\w*)\b/,3],[/\b(astigmatismo|hipermetropia|presbicia|vista cansada|borroso|no veo bien|veo mal)\b/,2],[/\bmiopia\b/,1]],
 lagrimal:[[/\b(ojos? secos?|sequedad|resequedad|lagrim\w*|superficie ocular|ardor|arden?|picazon|pican?|lloros\w*)\b/,4],[/\b(irritad\w*|rojos?|molestias?)\b/,2]],
 miopia:[[/\bcontrol\w* (de )?(la )?miopia\b/,5],[/\bmiopia\b/,2],[/\b(aument\w*|sub\w*|avanz\w*|crec\w*)\b.*\b(miopia|medida)\b|\b(miopia|medida)\b.*\b(aument\w*|sub\w*|avanz\w*|crec\w*)\b/,3]],
 terapia:[[/\b(terapia|enfoque|enfocar|coordinacion|ojo vago|ambliopia|estrabismo|ejercicios)\b/,4]],
 rehabilitacion:[[/\b(rehabilitacion|baja vision|apoyos? visual\w*|lupas?)\b/,5]],
 protesis:[[/\b(protesis|ojo artificial|ojo de vidrio)\b/,5]],
 progresivos:[[/\b(progresiv\w*|dynamic|bifocal\w*)\b/,5]],
 fotocromaticos:[[/\b(fotocromatic\w*|transitions|eyezen|se oscurecen|oscurec\w*)\b/,5]],
 armazones:[[/\b(armazon\w*|monturas?|marcos?|lunas?|gafas|anteojos|espejuelos)\b/,3]],
 cuidado:[[/\b(solucion\w*|limpi\w*|desinfec\w*|estuches?|lubricantes?|gotas)\b/,4],[/\b(cuidado|cuidar) (de )?(los |mis )?(lentes|lentillas)\b/,4]],
}
const NAME=new Map(services.map(s=>[s[0],s] as const))
export const serviceName=(id:ServiceId)=>NAME.get(id)![1]

function match(q:string):ServiceId[]{
 const exact=services.find(s=>plain(s[1])===q)
 if(exact)return [exact[0]]
 const scored=services.map(([id])=>({id,n:HINTS[id].reduce((t,[re,w])=>t+(re.test(q)?w:0),0)})).filter(s=>s.n>0).sort((a,b)=>b.n-a.n)
 return scored.filter(s=>s.n>=scored[0].n-1).slice(0,3).map(s=>s.id)
}

const LOSS=/\bperd\w* (de )?(la )?(vista|vision)\b|\b(de repente|repentin\w*)\b/
const PRICE=/\b(precios?|cuesta\w*|costos?|cuanto (vale|sale|es|cobran|cuesta\w*)|valor|valores|tarifas?|cobran|cotiza\w*|baratos?|caros?)\b/
const HOURS=/\b(horarios?|a que hora|que hora|abren|abiertos?|cierran|atienden|que dias|sabados?|domingos?|feriados?)\b/
const PLACE=/\b(donde (estan|queda\w*|se encuentran|es|los encuentro)|ubicacion|ubicados?|direccion|como llego|llegar|mapa|parqueadero|sucursal\w*)\b/
const PAY=/\b(tarjetas?|pagos?|pagar|efectivo|transferencia|credito|debito|diferido|cuotas)\b/
const BOOK=/\b(citas?|turnos?|agendar|agenda|reservar|reserva|separar)\b/
const PHONE=/\b(telefono|numero|llamar|llamo|celular|whatsapp|contactarlos|contactarme)\b/
const INSURE=/\b(seguros?|iess|issfa|isspol|convenios?|reembolso)\b/
const PROMO=/\b(promo\w*|descuentos?|ofertas?)\b/
const LIST=/\b(servicios?|que (hacen|ofrecen|tienen|venden)|catalogo|en que me ayudan|especialidades)\b/
const HUMAN=/\b(persona|humano|asesor\w*|alguien|doctor\w*|especialista)\b/
const SELF=/\b(eres (un |una )?(robot|bot|ia|persona|humano|real)|quien eres|inteligencia artificial)\b/
const DATA=/\b(mis datos|privacidad|guardan|historia clinica|mi ficha|mis resultados|mi receta esta)\b/
const HI=/^(hola|buen[oa]s?|buen dia|saludos|hey|que tal)\b/
const THANKS=/\b(gracias|muy amable|perfecto|listo|chao|adios|hasta luego)\b/

/** Invitación a escribir: qué puede pedir, el número y el botón directo. */
const contact=(id?:ServiceId)=>`Para obtener esa información, contáctate con nosotros al ${business.phone} o toca el botón de WhatsApp. Te dejamos el mensaje listo${id?' sobre '+serviceName(id).toLowerCase():''} y el equipo te responde por ahí.`

/** Responde un mensaje. `topic` es el último servicio del que se habló, para entender «¿y cuánto cuesta?». */
export function reply(message:string,topic?:ServiceId):Reply{
 const q=plain(message)
 if(!q)return {text:'Escríbeme tu pregunta y te ayudo.',actions:START.map(ask),topic}
 const found=match(q),id=found[0]??topic
 if(SELF.test(q))return {text:'Soy un asistente automático, no una persona. Respondo con la información de esta página y, para lo demás, te paso con el equipo de Retilens.',actions:[WA],topic}
 if(DATA.test(q))return {text:'No tengo acceso a fichas, recetas ni resultados, y no guardo lo que escribes aquí. Para algo de tu caso, habla directamente con el equipo.',actions:[WA,CALL],topic}
 if(INSURE.test(q))return {text:'Aquí no tengo datos sobre seguros ni convenios. '+contact(),actions:[WA,CALL],topic,intent:'seguro'}
 // Precio y horario pueden venir en la misma pregunta.
 const price=PRICE.test(q),hours=HOURS.test(q)
 if(price||hours){
  const what=price&&hours?'precios ni horarios':price?'precios':'horarios'
  return {text:`Aquí no tengo publicados ${what}. ${contact(id)}${PLACE.test(q)?' Estamos en: '+business.address:''}`,actions:[WA,CALL],topic:id,intent:price&&hours?'precio y horario':price?'precio':'horario'}
 }
 if(PROMO.test(q))return {text:'Las promociones cambian y aquí no las tengo. '+contact(id),actions:[WA,CALL],topic:id,intent:'promo'}
 if(PLACE.test(q))return {text:'Estamos en: '+business.address,actions:[MAPS,WA],topic}
 if(BOOK.test(q))return {text:`Las citas se piden por WhatsApp. Te dejo el mensaje listo${id?' sobre '+serviceName(id).toLowerCase():''}; solo revísalo y envíalo, o llámanos al ${business.phone}. El equipo te confirma el horario.`,actions:[WA,CALL],topic:id,intent:'cita'}
 if(PAY.test(q))return {text:business.payment+' Para otras formas de pago, consulta con el equipo.',actions:[WA],topic,intent:'pago'}
 if(PHONE.test(q)&&!found.length)return {text:`Puedes llamar o escribir por WhatsApp al ${business.phone}.`,actions:[WA,CALL],topic}
 if(SORE.test(q)||LOSS.test(q))return {text:`Por chat no podemos valorar una molestia: tiene que revisarte un profesional en persona, lo antes posible. Para pedir tu valoración, contáctate con nosotros al ${business.phone} o por WhatsApp.`,actions:[WA,CALL],topic:id,intent:'molestia'}
 if(found.length>1)return {text:'Puede tratarse de más de un servicio. ¿Cuál te interesa?',actions:[...found.map(f=>ask(serviceName(f))),WA],topic}
 if(found.length)return {text:NAME.get(found[0])![2]+` ¿Quieres más información? Escríbenos por WhatsApp o llámanos al ${business.phone}.`,actions:[{kind:'go',id:found[0]},WA,CALL],topic:found[0]}
 if(LIST.test(q))return {text:'Estos son los servicios. Toca uno y te cuento más.',actions:services.map(s=>ask(s[1])),topic}
 if(HUMAN.test(q))return {text:`Claro. Contáctate con nosotros al ${business.phone} o toca el botón de WhatsApp y te atiende el equipo de Retilens.`,actions:[WA,CALL],topic}
 if(HI.test(q))return {text:'Hola, ¿en qué te ayudo?',actions:START.map(ask),topic}
 if(THANKS.test(q))return {text:'Con gusto. Si necesitas algo más, aquí estoy.',actions:[],topic}
 if(/\blentes?\b/.test(q))return {text:'¿Qué tipo de lentes buscas?',actions:(['contacto','progresivos','fotocromaticos','armazones'] as ServiceId[]).map(s=>ask(serviceName(s))),topic}
 return {text:'Eso no lo tengo aquí. '+contact(),actions:[WA,CALL,ask('Ver servicios')],topic}
}

/** Mensaje que se abre listo en WhatsApp: se presenta, dice qué le interesa y qué quiere saber. */
export function waMessage(intent:Intent='info',topic?:ServiceId,ref=''){
 const name=topic&&serviceName(topic)
 const about=name?`Estoy interesado(a) en: ${name}.`:'Estoy interesado(a) en sus productos y servicios de óptica.'
 const want:Record<Intent,string>={
  info:'Quisiera más información: opciones disponibles, precios y horarios de atención.',
  precio:'Quisiera saber el precio y qué incluye.',
  horario:'Quisiera saber los días y horarios de atención.',
  'precio y horario':'Quisiera saber el precio, qué incluye y los horarios de atención.',
  cita:'Quisiera agendar una cita. ¿Qué días y horarios tienen disponibles?',
  promo:'Quisiera conocer las promociones vigentes.',
  seguro:'Quisiera saber si trabajan con seguros o convenios.',
  pago:'Quisiera saber qué formas de pago aceptan.',
  molestia:'Tengo una molestia en los ojos y quisiera una valoración lo antes posible. ¿Cuándo me pueden atender?',
 }
 return `Hola, Retilens. Les escribo desde su página web. ${intent==='molestia'?'':about+' '}${want[intent]} Gracias.${ref?' Ref. '+ref:''}`
}

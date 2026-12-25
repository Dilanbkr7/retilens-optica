'use client'
import {useEffect,useRef,useState} from 'react'
import type {FormEvent,KeyboardEvent} from 'react'
import {business,waLink} from './catalog'
import {HELLO,START,reply,waMessage} from './bot'
import type {Action,Intent,ServiceId} from './bot'
import WaIcon from './WaIcon'
import './chatbot.css'

type Msg={me?:boolean,text:string,actions?:Action[],topic?:ServiceId,intent?:Intent}
const FIRST:Msg={text:HELLO,actions:START.map(label=>({kind:'ask',label}))}

/** Chat de ayuda. Las respuestas salen de app/bot.ts; la conversación vive solo en esta pestaña. */
export default function Chatbot({refCode}:{refCode:string}){
 const [open,setOpen]=useState(false),[log,setLog]=useState<Msg[]>([FIRST]),[draft,setDraft]=useState('')
 const panel=useRef<HTMLDivElement>(null),list=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null),opener=useRef<HTMLButtonElement>(null)

 // La portada captura la rueda, el dedo y mueve la página: dentro del chat esos gestos no deben llegarle.
 useEffect(()=>{
  const el=panel.current;if(!open||!el)return
  const keep=(e:Event)=>e.stopPropagation()
  const kinds=['wheel','touchstart','touchmove','touchend','pointerdown','pointermove'] as const
  kinds.forEach(k=>el.addEventListener(k,keep,{passive:true}))
  // En celular no se abre el teclado solo: taparía las opciones.
  if(matchMedia('(hover:hover)').matches)input.current?.focus({preventScroll:true})
  return ()=>kinds.forEach(k=>el.removeEventListener(k,keep))
 },[open])
 // Cada respuesta se muestra desde la pregunta que la originó.
 useEffect(()=>{
  const box=list.current;if(!open||!box||log.length<2)return
  const last=box.querySelector<HTMLElement>('[data-me]:nth-last-child(2)')
  if(last)box.scrollTop=last.offsetTop-12
 },[log,open])

 function send(text:string){
  const clean=text.trim();if(!clean)return
  setLog(l=>{
   const topic=l[l.length-1].topic
   return [...l,{me:true,text:clean},reply(clean,topic)]
  })
  setDraft('')
 }
 const submit=(e:FormEvent)=>{e.preventDefault();send(draft)}
 // El botón vuelve a ser visible tras el render; ahí recibe el foco.
 const close=()=>{setOpen(false);requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}))}
 const keys=(e:KeyboardEvent)=>{e.stopPropagation();if(e.key==='Escape')close()}
 function visit(id:ServiceId){
  setOpen(false)
  document.getElementById('s-'+id)?.scrollIntoView({block:'center'})
 }
 function button(a:Action,m:Msg,i:number){
  if(a.kind==='ask')return <button key={i} type="button" className="cb-chip" onClick={()=>send(a.label)}>{a.label}</button>
  if(a.kind==='go')return <button key={i} type="button" className="cb-chip" onClick={()=>visit(a.id)}>Ver en la página</button>
  if(a.kind==='maps')return <a key={i} className="cb-chip" href={business.maps} target="_blank" rel="noreferrer">Ver en Maps</a>
  if(a.kind==='call')return <a key={i} className="cb-chip" href={business.tel}>Llamar al {business.phone}</a>
  return <a key={i} className="cb-chip cb-wa" href={waLink(waMessage(m.intent,m.topic,refCode))} target="_blank" rel="noreferrer"><WaIcon size={15}/>Escribir por WhatsApp</a>
 }
 return <>
  <button ref={opener} type="button" className="cb-open" data-hidden={open?'':undefined} aria-expanded={open} aria-controls="chat" aria-label="Abrir el chat de ayuda" onClick={()=>setOpen(true)}>
   <img src="/hero/buho-192.webp" alt="" width="44" height="44"/><span>¿Te ayudo?</span>
  </button>
  {open&&<div ref={panel} id="chat" className="cb" role="dialog" aria-label="Chat de ayuda de Retilens" onKeyDown={keys}>
   <div className="cb-head"><img src="/hero/buho-192.webp" alt="" width="40" height="40"/>
    <p><b>Retilens</b><span>Asistente virtual</span></p>
    <button type="button" onClick={close} aria-label="Cerrar el chat">×</button></div>
   <div ref={list} className="cb-log" role="log" aria-live="polite" tabIndex={0}>
    {log.map((m,i)=><div key={i} className="cb-msg" data-me={m.me?'':undefined}>
     <p>{m.text}</p>
     {!!m.actions?.length&&<div className="cb-actions">{m.actions.map((a,n)=>button(a,m,n))}</div>}
    </div>)}
   </div>
   <form className="cb-form" onSubmit={submit}>
    <input ref={input} value={draft} onChange={e=>setDraft(e.target.value)} maxLength={300} placeholder="Escribe tu pregunta" aria-label="Escribe tu pregunta" autoComplete="off" enterKeyHint="send"/>
    <button type="submit" disabled={!draft.trim()}>Enviar</button>
   </form>
   <p className="cb-note">Información general, no reemplaza una consulta. No guardamos este chat.</p>
  </div>}
 </>
}

import {Sora,Inter,Instrument_Serif} from 'next/font/google'
import './style.css'

// Tipografía: Sora (títulos, geométrica y contundente), Inter (texto) e
// Instrument Serif en cursiva para los acentos.
const head=Sora({subsets:['latin'],display:'swap',variable:'--f-head'})
const body=Inter({subsets:['latin'],display:'swap',variable:'--f-body'})
const serif=Instrument_Serif({subsets:['latin'],weight:'400',style:'italic',display:'swap',variable:'--f-serif'})

export const metadata = {
 title:'Retilens Óptica | Contactología especializada en Quito',
 description:'Lentes de contacto, examen visual y óptica en la av. del Maestro y Río Putumayo. Solicita una cita en Quito.',
 icons:{icon:'/hero/icono-64.png'},referrer:'no-referrer'
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="es-EC" className={`${head.variable} ${body.variable} ${serif.variable}`}><body>{children}</body></html>
}

import {Montserrat,Poppins} from 'next/font/google'
import './style.css'

// Tipografía del sistema: Montserrat (títulos, etiquetas y botones) y Poppins
// (textos y acentos en cursiva).
const head=Montserrat({subsets:['latin'],weight:['500','600','700','800'],style:['normal','italic'],display:'swap',variable:'--f-head'})
const body=Poppins({subsets:['latin'],weight:['400','500','600'],style:['normal','italic'],display:'swap',variable:'--f-body'})

export const metadata = {
 title:'Retilens Óptica | Contactología especializada en Quito',
 description:'Lentes de contacto, examen visual y óptica en la av. del Maestro y Río Putumayo. Solicita una cita en Quito.',
 icons:{icon:'/hero/icono-64.png'},referrer:'no-referrer'
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="es-EC" className={`${head.variable} ${body.variable}`}><body>{children}</body></html>
}

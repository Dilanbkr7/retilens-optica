import './style.css'
export const metadata = {
 title:'Retilens Óptica | Contactología especializada en Quito',
 description:'Lentes de contacto, examen visual y óptica en la av. del Maestro y Río Putumayo. Solicita una cita en Quito.',
 icons:{icon:'/buho.png'},referrer:'no-referrer'
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="es-EC"><body>{children}</body></html>
}

export const services = [
 ['contacto','Lentes de contacto','Evaluamos tu graduación y el ajuste del lente. Trabajamos con lentes esféricos, tóricos, semiblandos y de alta graduación. También te enseñamos a colocarlos y retirarlos.'],
 ['esclerales','Lentes esclerales','Consulta por la adaptación de lentes de apoyo escleral BostonSight y la valoración de córneas irregulares o queratocono. La elección depende del examen.'],
 ['multifocales','Contacto multifocal','Si alternas entre la lectura y la visión de lejos, podemos evaluar opciones de contacto multifocal para la presbicia. Trae tu receta si ya tienes una.'],
 ['examen','Examen visual','Revisamos cómo ves de cerca y de lejos. Puedes consultar por miopía, hipermetropía, astigmatismo o presbicia y revisar tu graduación actual.'],
 ['lagrimal','Superficie ocular','Evaluamos la película lagrimal y la superficie del ojo. Cuéntanos en consulta cuándo aparecen las molestias y si usas lentes de contacto.'],
 ['miopia','Control de miopía','Pregunta por las opciones de seguimiento de la miopía. Si tienes mediciones anteriores, llévalas para comparar los cambios en tu graduación.'],
 ['terapia','Terapia visual','Consulta cómo se evalúan el enfoque y la coordinación de los ojos, y cuándo se recomienda un plan de ejercicios supervisados.'],
 ['rehabilitacion','Rehabilitación visual','Cuéntanos qué actividades se te dificultan, como leer o reconocer detalles. Te orientamos sobre la valoración y los apoyos visuales disponibles.'],
 ['protesis','Prótesis oculares','Puedes solicitar una conversación privada sobre el proceso de valoración, adaptación y seguimiento. Para reservar basta con pedir un horario.'],
 ['progresivos','Lentes progresivos','Conoce los progresivos Dynamic para lectura, pantalla y visión lejana. Revisamos contigo el uso que das a tus lentes antes de elegir el diseño.'],
 ['fotocromaticos','Lentes fotocromáticos','Pregunta por Eyezen Start con Transitions GEN S. Estos lentes cambian de tono con la luz. Consulta por colores, graduaciones y disponibilidad.'],
 ['armazones','Armazones y lunas','Explora monturas y lunas según tu receta, el ajuste del puente y el uso diario. Puedes llevar tus lentes actuales para comparar.'],
 ['cuidado','Cuidado de los lentes','Consulta por soluciones de limpieza y desinfección, estuches y lubricantes compatibles con tus lentes. Pregunta por las promociones vigentes.']
] as const
export const photos=[
 ['consulta','Una persona sostiene el lente frente al espejo','Preparación del lente'],
 ['colocar','Práctica de colocación frente al espejo del consultorio','Colocación frente al espejo'],
 ['mesa','Una persona prepara sus lentes en la mesa de consulta','Manejo de los lentes'],
 ['practica','Práctica con el espejo de mesa','Práctica en consulta'],
 ['lagrima','Evaluación con tira de medición lagrimal','Evaluación lagrimal']
]
export function origin(search:string){
 const p=new URLSearchParams(search)
 const source=p.get('utm_source')?.toLowerCase()
 const code=source==='tiktok'?'TT':source==='meta'?'ME':source==='instagram'?'IG':source==='facebook'?'FB':''
 const campaign=p.get('utm_campaign')||''
 return code && /^r[0-9]{2}$/i.test(campaign)?code+'-'+campaign.toUpperCase():code
}
export function whatsapp(ref:string,topic=''){
 const msg='Hola, Retilens. Quisiera consultar horarios para una cita'+(topic?' ('+topic+')':'')+'.'+(ref?' Ref. '+ref:'')
 return waLink(msg)
}
export const waLink=(msg:string)=>'https://wa.me/593997053656?text='+encodeURIComponent(msg)
// Datos del local que usa el chat. Son los mismos que muestra la sección Cita (app/ThroughLens.tsx).
export const business={
 address:'Av. del Maestro y Río Putumayo, esquina, en Quito. Frente a Teventas.',
 phone:'099 705 3656',tel:'tel:+593997053656',
 maps:'https://www.google.com/maps/search/?api=1&query=Av.+del+Maestro+y+R%C3%ADo+Putumayo+Quito+Ecuador',
 payment:'Aceptamos tarjetas de crédito y débito.'
}

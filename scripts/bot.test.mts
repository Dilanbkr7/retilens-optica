import test from 'node:test'
import assert from 'node:assert/strict'
// @ts-ignore
import {reply,waMessage} from '../app/bot.ts'
// @ts-ignore
import {services} from '../app/catalog.ts'

for(const q of ['No veo nada de un ojo','me duele mucho el ojo','tengo el ojo rojo y uso lentes de contacto','me cayó cloro en el ojo','perdí la visión de repente'])test('molestia sin 911: '+q,()=>{const r=reply(q);assert.equal(r.intent,'molestia');assert.doesNotMatch(r.text,/911|emergencia|hospital/)})
test('molestia: invita a valoración',()=>{const r=reply('me duele el ojo');assert.equal(r.intent,'molestia');assert.match(r.text,/profesional en persona/);assert.match(r.text,/099 705 3656/)})
test('mensaje de WhatsApp',()=>{
 assert.match(waMessage(),/productos y servicios de óptica.*más información/)
 assert.match(waMessage('precio','esclerales','ME-R01'),/Lentes esclerales.*precio.*Ref\. ME-R01/)
 for(const q of ['cuánto cuesta','atienden los sábados?','atienden con el IESS?','hay descuentos?','quién ganó el partido'])assert.match(reply(q).text,/099 705 3656/)
})

const topics:[string,string][]=[['tengo queratocono','esclerales'],['Quiero lentes de contacto','contacto'],['me arden los ojos con la pantalla','lagrimal'],['la miopía de mi hijo sigue aumentando','miopia'],['hacen exámenes de la vista?','examen'],['lentes que se oscurecen con el sol','fotocromaticos'],['ojo vago','terapia'],['necesito una prótesis ocular','protesis'],['venden solución para limpiar?','cuidado'],['quiero cambiar de montura','armazones'],['vista cansada','examen']]
for(const [q,id] of topics)test('servicio: '+q,()=>assert.equal(reply(q).topic,id))
// Cada botón de la lista de servicios abre su propio servicio.
for(const [id,name,text] of services)test('botón: '+name,()=>{const r=reply(name);assert.equal(r.topic,id);assert.ok(r.text.startsWith(text))})

test('dirección',()=>assert.match(reply('¿Dónde están?').text,/Río Putumayo/))
test('tarjetas',()=>assert.match(reply('¿puedo pagar con tarjeta?').text,/crédito y débito/))
test('precio no se inventa y recuerda el servicio',()=>{const r=reply('¿y cuánto cuesta?','esclerales');assert.match(r.text,/no tengo publicados precios/);assert.equal(r.topic,'esclerales');assert.doesNotMatch(r.text,/\$/)})
test('horario no se inventa',()=>assert.match(reply('atienden los sábados?').text,/no tengo publicados horarios/))
test('cita',()=>assert.ok(reply('Quiero una cita').actions.some((a:{kind:string})=>a.kind==='whatsapp')))
test('seguro',()=>assert.match(reply('atienden con el IESS?').text,/seguros/))
test('desconocido',()=>assert.match(reply('quién ganó el partido').text,/no lo tengo aquí/))
test('todas las respuestas tienen texto',()=>{for(const q of ['','???','asdf','hola','gracias'])assert.ok(reply(q).text)})

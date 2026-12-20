# Retilens Óptica

Versión 2 con portada 2.5D en Next.js y TypeScript. Abre CMD en la carpeta que contiene package.json. Usa Node 24 y npm 11.

```cmd
npm ci
npm run check
npm run dev
```

Abre http://localhost:3000 y detén el servidor con Ctrl+C. Si el puerto está ocupado usa npm run dev -- --port 3002 y abre http://localhost:3002.

- app/page.tsx contiene los textos y enlaces. WhatsApp abre una conversación, sin guardar citas.
- app/page.tsx coordina foto, anillo y cristal con GSAP. El modo de movimiento reducido desactiva el efecto.
- public contiene dos PNG recreados desde el anuncio, pendientes de aprobación de marca. Usa el logo completo en fondo claro.
- app/firestore.ts permite inicializar Firestore bajo demanda. En .env.local se pueden definir NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_APP_ID y NEXT_PUBLIC_FIREBASE_API_KEY con la configuración web del proyecto. No incluyas claves privadas. La portada no consulta ni guarda datos.
- npm run build exporta out. firebase.json apunta a esa carpeta. Para publicar en un sitio nuevo, confirma el ID del proyecto y su sitio predeterminado antes de ejecutar npx firebase-tools login y luego npx firebase-tools deploy --only hosting --project ID_DEL_PROYECTO. El despliegue reemplaza el contenido del sitio seleccionado. El dominio se conecta desde Firebase Hosting con los registros DNS que indique la consola.

Antes de publicar confirma el punto exacto del mapa, los servicios y el uso del logo. El mapa actual busca la intersección. No se incluyen horarios, condiciones bancarias ni acreditaciones comerciales.

Las cinco fotos WebP son material de consulta del cliente. Antes de publicar confirma autorización de uso en la web y campañas para cada persona identificable, incluidos los permisos correspondientes si hay menores. Quita de public cualquier archivo sin permiso y retira sus referencias en app/catalog.ts y app/page.tsx.

Para probar abre http://localhost:3000/?utm_source=meta&utm_medium=paid_social&utm_campaign=r01#esclerales
Los códigos ME, FB, IG o TT se preparan en el mensaje editable de WhatsApp. No se almacenan clics ni datos personales en Firestore. Usa Campanas_Retilens.html fuera del sitio para configurar cada destino. Revisa el enlace en el navegador interno de cada plataforma antes de invertir.

## Portada inmersiva (2 secciones con scroll)

1. **El ojo del búho** (`app/HeroLens.tsx`): el logo completo se expande desde el ojo del búho, la cámara entra en ese ojo y el iris cae exactamente sobre el ojo de la paciente en el examen con luz azul. La foto se abre en círculo desde ahí y queda en 2.5D: fondo, equipo en primer plano y brillo del ojo se mueven a distinta profundidad (scroll y mouse).
2. **Cuatro mundos** (`app/ServiceDepth.tsx`): los 13 servicios agrupados en Lentes de contacto, Salud visual, Óptica y monturas, y Terapia y rehabilitación (`app/groups.ts`). La cámara avanza en profundidad de un grupo al siguiente. Cada servicio enlaza a su detalle en "¿Qué estás buscando?".

- Un gesto (rueda, swipe o tecla) mueve exactamente una parada: GSAP ScrollTrigger con `pin`, `scrub` y `snap` a etiquetas.
- Estilos en `app/immersive.css`. Motas de luz en canvas a media resolución (`app/Dust.tsx`), solo mientras se ven.
- Con "reducir movimiento" no hay pin ni animaciones: se ve la foto con el texto y los cuatro grupos uno debajo del otro.
- Capas en `public/hero/`, generadas con `python scripts/hero-assets.py FOTO_EXAMEN.jpg LOGO_CON_ICONOS.png` (Pillow, numpy y opencv-python-headless). El búho y el logo tienen los azules oscuros aclarados para el fondo oscuro.
- La foto del examen con luz azul también muestra a una persona identificable: confirma su autorización antes de publicar.

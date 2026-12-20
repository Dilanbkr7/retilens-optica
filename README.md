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

## Portada inmersiva (3 secciones con scroll)

El búho del logo (`app/Guide.tsx`) acompaña todo el recorrido: en cada parada vuela a otro lugar y explica algo corto. Sus frases y posiciones están en `app/story.ts`.

1. **El ojo** (`app/EyeMacro.tsx`): un ojo en macro dibujado por código (`app/iris.ts`, sin fotos de terceros). En la córnea flotan ventanas con fotos y servicios de Retilens. Con el scroll, la pupila se dilata y la cámara entra en ella.
2. **Capa por capa** (`app/EyeLayers.tsx`): el ojo se separa en capas (lágrima, córnea, iris, cristalino, vítreo, retina y esclera) y la cámara baja por ellas. En cada una, el búho cuenta qué servicio la cuida.
3. **A través del lente** (`app/ThroughLens.tsx`): una cartilla desenfocada. Unas gafas suben y dentro de sus lunas todo se ve nítido. Cierra con la cita por WhatsApp, la dirección y el teléfono.

- Un gesto (rueda, swipe o tecla) mueve una parada: GSAP ScrollTrigger con `pin`, `scrub` y `snap` a etiquetas sin inercia (`app/scrollStory.ts`).
- Los enlaces de campaña con `#servicio` (por ejemplo `#esclerales`) llevan a la sección de capas y preparan el mensaje de WhatsApp.
- Estilos en `app/immersive.css`. Motas de luz en canvas a media resolución (`app/Dust.tsx`).
- Con "reducir movimiento" no hay pin ni animaciones: las tres secciones se ven quietas y completas.
- `scripts/hero-assets.py` genera `public/hero/buho-640.webp` (búho con los azules oscuros aclarados para fondo oscuro) y `examen-960.webp`.
- La foto del examen con luz azul muestra a una persona identificable: confirma su autorización antes de publicar.

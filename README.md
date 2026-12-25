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
- Publicar en Firebase Hosting (`firebase.json` sirve la carpeta `out` con caché larga para `_next/static` e imágenes, y sin caché para el HTML):
  1. Una sola vez: `npx -y firebase-tools login` y `npx -y firebase-tools use --add` (elige el proyecto de Firebase; queda guardado en `.firebaserc`).
  2. Vista previa temporal, para revisar o mostrar al cliente: `npm run demo`. Crea un enlace `https://<proyecto>--demo-xxxx.web.app` que dura 7 días y no toca el sitio principal.
  3. Sitio principal: `npm run deploy` (publica en `https://<proyecto>.web.app`; reemplaza lo que haya ahí). El dominio propio se conecta desde Firebase Hosting con los registros DNS que indique la consola.

Antes de publicar confirma el punto exacto del mapa, los servicios y el uso del logo. El mapa actual busca la intersección. No se incluyen horarios, condiciones bancarias ni acreditaciones comerciales.

Las cinco fotos WebP son material de consulta del cliente. Antes de publicar confirma autorización de uso en la web y campañas para cada persona identificable, incluidos los permisos correspondientes si hay menores. Quita de public cualquier archivo sin permiso y retira sus referencias en app/catalog.ts y app/page.tsx.

Para probar abre http://localhost:3000/?utm_source=meta&utm_medium=paid_social&utm_campaign=r01#esclerales
Los códigos ME, FB, IG o TT se preparan en el mensaje editable de WhatsApp. No se almacenan clics ni datos personales en Firestore. Usa Campanas_Retilens.html fuera del sitio para configurar cada destino. Revisa el enlace en el navegador interno de cada plataforma antes de invertir.

## Página

El hero es **una pantalla fijada con dos escenas** (`app/Hero.tsx`) y un solo gesto; el resto de la página baja normal.

El búho del logo (`app/Guide.tsx`) explica solo en el hero, con dos frases cortas (`app/story.ts`), y se despide al terminarlo.

1. **El ojo** (`app/EyeMacro.tsx`): un ojo en macro dibujado por código (`app/iris.ts`, sin fotos de terceros), solo con el titular. Con un gesto, la pupila se dilata y la cámara entra en ella.
2. **Capa por capa** (`app/EyeLayers.tsx`): de la oscuridad de la pupila sale directo el despiece completo y alineado (lágrima, córnea, iris, cristalino, vítreo, retina y esclera). Cada capa dice qué servicio la cuida y enlaza a su tarjeta.
3. **Servicios** (`app/Services.tsx`): se arman con el scroll (GSAP scrub en `app/page.tsx`); cuatro grupos (Lentes de contacto, Salud visual, Lentes y monturas, Terapia y rehabilitación), cada uno con su color, su imagen y una tarjeta por servicio con su botón de WhatsApp. Las tarjetas tienen id `s-<servicio>`.
4. **En consulta** (`app/Consulta.tsx`): tres pasos con fotos del consultorio.
5. **Cita** (`app/ThroughLens.tsx`): una cartilla desenfocada; al entrar la sección, unas gafas suben y dentro de sus lunas todo se ve nítido. Al lado, WhatsApp, dirección, teléfono y Maps.

- En el hero, un gesto (rueda, swipe o tecla) mueve una parada: GSAP ScrollTrigger con `pin`, `scrub` y `snap` a etiquetas sin inercia (`app/scrollStory.ts`).
- Los enlaces de campaña con `#servicio` (por ejemplo `#esclerales`) llevan a la tarjeta de ese servicio y preparan el mensaje de WhatsApp.
- Estilos en `app/immersive.css`. Motas de luz en canvas a media resolución (`app/Dust.tsx`).
- Con "reducir movimiento" no hay pin ni animaciones: todo se ve quieto y completo.
- `scripts/hero-assets.py` genera `public/hero/buho-192.webp` (búho con los azules oscuros aclarados para fondo oscuro) y `examen-960.webp`.
- El ojo y las 7 capas ya vienen como imágenes (`public/hero/ojo-*.webp`, `capa-*.webp`): el navegador no dibuja nada al cargar.
  - El ojo se genera con `node scripts/render-hero.cjs` a partir de los pintores en canvas de `scripts/hero-paint/`. Si cambias un pintor, vuelve a correrlo.
  - Las capas se recortan de la imagen de referencia (fondo azul oscuro) con `python3 scripts/cut-layers.py <referencia.png>` (OpenCV + NumPy). Si cambian sus tamaños, actualiza `w` y `h` en `LAYERS` de `app/EyeLayers.tsx`.
- La foto del examen con luz azul muestra a una persona identificable: confirma su autorización antes de publicar.

## Chat de ayuda

- `app/bot.ts` decide las respuestas y `app/Chatbot.tsx` dibuja la ventana. Funciona en el navegador: sin IA externa, sin claves y sin costo por mensaje.
- Los datos salen de `app/catalog.ts` (`services` y `business`). Si cambias un texto ahí, el chat cambia también. Las palabras que llevan a cada servicio están en `HINTS`.
- No inventa precios, horarios, seguros ni promociones: lo dice, da el número y abre WhatsApp con un mensaje detallado según lo que preguntó (`waMessage` en `app/bot.ts`). No diagnostica ni guarda la conversación.
- Pruebas: `npm run test:bot` (Node 24).

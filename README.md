# Plan Social
PWA personal en español para organizar publicaciones. React, Vite, Tailwind, Supabase y Claude Sonnet 5.5.

## 1. Supabase
1. Crea un proyecto en https://supabase.com/dashboard.
2. En SQL Editor, ejecuta una sola vez `supabase/schema.sql`. Crea posts, marca, RLS, trigger y bucket privado contenidos (50 MiB por archivo). Las rutas de almacenamiento empiezan con el UUID del usuario. No hagas público el bucket.
3. En Authentication > Users crea tu usuario con correo y contraseña segura (confirma el correo al crearlo). Desactiva el registro público en Authentication > Providers / configuración de Auth (Allow new users to sign up). No hay registro en la interfaz.
4. En Connect / API Keys copia la Project URL y la clave pública legacy anon (no service_role). Copia `.env.example` a `.env.local` y completa los valores. Si tu proyecto utiliza dominio personalizado, configura también VITE_STORAGE_URL según el endpoint TUS de tu proyecto. Para proyectos estándar usa https://<project-ref>.storage.supabase.co.
5. Revisa que el límite global de Storage permita 50 MiB. Si deseas más, cambia el límite del bucket, del plan y la constante LIMIT en src/main.jsx y los mensajes de interfaz. Las cargas usan TUS con progreso. Los videos MOV con códecs no soportados por el navegador pueden guardarse pero no previsualizarse ni analizarse; conviértelos a MP4 H.264 si es necesario.

## 2. IA (Anthropic)
Obtén una clave en https://console.anthropic.com/ y habilita facturación. Nunca la pongas en .env.local ni en una variable VITE_. Desde la raíz del proyecto, con Node instalado:

```sh
npx supabase login
npx supabase link --project-ref TU_PROJECT_REF
npx supabase secrets set ANTHROPIC_API_KEY=TU_CLAVE
npx supabase functions deploy descripcion --no-verify-jwt
```
La opción --no-verify-jwt permite que la función valide el token por sí misma usando auth.getUser(); no elimina la comprobación de usuario. La función obtiene el perfil de marca desde la base de datos con RLS y no usa service_role. Alternativamente guarda el secreto desde Edge Functions > Secrets en el dashboard. El secreto SUPABASE_ANON_KEY y SUPABASE_URL están disponibles en el entorno estándar de Edge Functions. No compartas la clave ni la dejes en el historial de la terminal; usa el dashboard si prefieres. Claude recibe el primer archivo visual convertido a JPEG, o el fotograma inicial del primer video, no todos los archivos del carrusel. Si no adjuntas archivos, usa el contexto. El streaming se lee como SSE. Detener cancela la lectura y petición del navegador; no garantiza que Anthropic deje de facturar tokens ya generados.

## 3. Ejecutar en tu equipo
Node 22 LTS recomendado. Desde la raíz:

```sh
npm install
npm run dev
```
Abre la URL que indique Vite (normalmente http://localhost:5173). Inicia sesión. Configura Mi marca antes de generar textos. Para producción:

```sh
npm run build
npm run preview
```

## 4. Publicar en Vercel
Sube el proyecto a un repositorio privado de GitHub (sin .env.local ni claves privadas). En https://vercel.com/new importa el repositorio, elige Vite, comando npm run build, carpeta dist. Agrega VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY y VITE_STORAGE_URL en Environment Variables. Despliega. También puedes usar Netlify con los mismos valores. Configura Site URL en Supabase Authentication > URL Configuration con tu URL HTTPS final.

## 5. Instalar en celular
Android: abre la URL HTTPS en Chrome, menú > Instalar aplicación / Agregar a pantalla de inicio. iPhone: Safari > Compartir > Agregar a inicio. La PWA tiene manifest, iconos y service worker; los datos privados y archivos no se guardan en la caché del service worker. Se requiere conexión para consultar Supabase, generar textos o descargar piezas. Las vistas previas pueden usar caché temporal del navegador.

## 6. Flujo de publicación
Programa un post, elige archivos y escribe el contexto. Genera o edita la descripción, guarda. El día elegido toca Descargar: intenta copiar el texto inmediatamente y prepara los archivos renombrados. En la hoja siguiente usa Compartir / guardar en galería si el dispositivo admite compartir archivos, o descarga cada uno. El destino Galería/Fotos depende del sistema; la web no puede escribir directamente en él. Cierra la hoja para liberar los archivos de memoria. Marca como publicado manualmente. La app no publica automáticamente en redes.

## 7. Comprobaciones antes de usar en producción
- Inicia sesión y verifica que no sea posible registrar usuarios externos.
- Crea dos usuarios temporalmente para comprobar que uno no puede leer, editar, firmar o borrar los datos del otro; elimina el usuario de prueba al finalizar.
- Crea un post con foto y otro con MP4; comprueba carga, progreso, reproducción, IA, otra versión, detener, edición, descarga, cambio de estado y eliminación.
- Prueba en Android y iOS reales, incluyendo compartir archivos, copia al portapapeles y modo oscuro.
- Storage y Postgres son servicios separados; si se interrumpe una operación de borrado o edición, pueden quedar archivos huérfanos o referencias faltantes. Revisa el bucket en caso de error. El indicador suma los tamaños registrados, no la facturación real de Storage ni objetos huérfanos. La interfaz prepara los archivos de una publicación en memoria, por lo que carruseles grandes pueden agotar memoria en móviles.
- Controla uso y facturación de Anthropic y Supabase. No se incluyen cuotas propias de IA ni backups automáticos.

El perfil de marca es único por usuario, tal como se solicitó. No incluye gestión de varias marcas ni sincronización con redes sociales.

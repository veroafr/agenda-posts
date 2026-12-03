# Parrilla semanal — publicación sin terminal

## 1. GitHub
Descomprime el ZIP. En github.com, inicia sesión con tu cuenta, crea un repositorio privado (o abre el existente). En el repositorio elige Add file > Upload files. Arrastra los archivos y las carpetas **dentro** de parrilla-semanal (no la carpeta exterior). Deben quedar package.json, index.html, vite.config.js, public y src en la raíz. Confirma con Commit changes. Si estás reemplazando una versión anterior, es más sencillo crear un repositorio nuevo; evita mezclar archivos de versiones distintas. No subas claves ni archivos .env. Si Windows oculta .gitignore, usa la opción Create new file de GitHub para crearlo con el contenido del ZIP.

## 2. Cloudflare Pages
En dash.cloudflare.com, entra a Workers & Pages, Create application, Pages, conecta GitHub y selecciona el repositorio. Elige la rama main. Framework preset: React (Vite), si aparece; build command: `npm run build` (lo ejecuta Cloudflare, no tú); build output directory: `dist`; root directory: vacío o raíz. Añade las variables de entorno antes de publicar:
- VITE_SUPABASE_URL: URL del proyecto existente.
- VITE_SUPABASE_ANON_KEY: clave pública anon o publishable de ese proyecto.
Obtén ambos valores del panel Supabase, opción Connect o Settings > API Keys. No uses service_role ni claves secretas. Pulsa Save and Deploy. Si agregas variables posteriormente, inicia un nuevo despliegue para que Vite las incorpore.

## 3. Supabase
No se requiere ejecutar SQL ni cambiar tablas, bucket o función. Se usa tu configuración existente: posts, marca (hashtags), contenidos (privado) y descripcion (prompt, imagen, mime). Inicia sesión con el usuario existente. La Edge Function debe aceptar solicitudes del dominio Pages (CORS), verificar la sesión y responder con {texto} o {error}. La clave de Anthropic permanece en Supabase.

## 4. Celular
Abre la URL HTTPS de Pages. En Chrome Android: menú > Instalar aplicación / Añadir a pantalla de inicio. En Safari iPhone: Compartir > Añadir a pantalla de inicio. La app necesita Internet; no conserva piezas privadas en una caché offline.

## 5. Descargas
El botón Descargar intenta copiar el texto inmediatamente y prepara los archivos. Pulsa Compartir / guardar en galería si aparece, o descarga cada archivo. El segundo toque permite que el navegador autorice la Web Share API; el destino disponible depende del sistema operativo. Los MOV reciben extensión .mp4, pero no se recodifican: cambiar la extensión no convierte el contenedor. Si la red social requiere un MP4 real, exporta el video como MP4 desde el editor original. Algunos videos MOV tampoco pueden generar miniatura en determinados navegadores.

## 6. Prueba inicial
Entra, guarda el perfil de marca, crea un post de prueba con un JPG, genera descripción, guarda, recarga, descarga, cambia estado y elimina el post. Repite desde el celular y con un video. Si no puedes generar texto, revisa la función existente y CORS; si no puedes guardar, revisa que la sesión y las políticas existentes permitan el acceso a tus propias filas y a la carpeta de tu usuario. La eliminación en la base y Storage no es una transacción única: ante un fallo parcial se informa si quedaron archivos sin borrar. Los archivos se suben solo al guardar y se intenta limpiar las subidas si falla el guardado.

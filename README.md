# RemoteControl Global — app de compartir pantalla con consentimiento

## Qué hace
- Servidor público de señalización desplegable en Render.
- Panel web del asistente: `https://TU-SERVICIO.onrender.com`.
- Aplicación de escritorio Windows con ventana visible de aceptar/rechazar.
- La persona debe pulsar "Aceptar y continuar" y luego "Elegir pantalla y compartir".
- El navegador/Electron abre el selector nativo para elegir pantalla o ventana.
- La persona puede detener la transmisión cuando quiera.

**No incluye control de mouse/teclado, ejecución de comandos, acceso a archivos,
persistencia oculta, cámara ni micrófono.**

## Publicar servidor en Render
1. Crea un repositorio vacío en GitHub.
2. Sube todos los archivos de esta carpeta (sin `node_modules`).
3. En Render: New → Blueprint, conecta el repositorio y confirma el servicio.
4. Espera el despliegue. Copia la URL HTTPS, por ejemplo `https://remotecontrol-global.onrender.com`.
5. Abre esa URL para el panel del asistente.

No compartas contraseñas ni tokens de GitHub con nadie. ChatGPT no necesita iniciar sesión en tu cuenta.

## Crear el .exe en Windows
Instala Node.js LTS desde https://nodejs.org/.
1. Descarga/descomprime el proyecto.
2. Abre CMD dentro de la carpeta.
3. Ejecuta:
   `npm install`
   `npm run build:win`
4. El instalador estará en `dist/`.

Para probar la app sin crear instalador:
   `npm run desktop`

## Conectar dos computadoras
1. El asistente abre la URL Render y escribe un código de 8 caracteres.
2. La persona ejecuta el .exe, introduce la URL HTTPS de Render y el mismo código.
3. Pulsa "Aceptar y continuar".
4. Pulsa "Elegir pantalla y compartir" y elige qué compartir.
5. Para terminar, pulsa "Detener y desconectar".

## Nota técnica
La app usa WebRTC con STUN público para intentar conexión directa. Algunas redes
requieren TURN para atravesar NAT/firewalls; para fiabilidad global configura
un proveedor TURN seguro y añade sus credenciales como variables/secretos.
Render aloja la señalización; el flujo de video normalmente es peer-to-peer.

# Tarjeta-Navidad

Tarjeta de Navidad animada en 3D de la familia Guerrero, hecha con Three.js.

Se abre un regalo y empieza una película corta con música: un tren que deletrea FELIZ NAVIDAD, el trineo con sus renos frente a la luna, un pueblo nevado, un árbol que se arma solo y el saludo final con fuegos artificiales. Al final se puede tocar el cielo para lanzar más.

## Verla

Abre `index.html` en el navegador (necesita internet para cargar Three.js y las fuentes).

## Desplegarla

Es un sitio estático, sin compilación: publica la carpeta tal cual en GitHub Pages, Vercel o Netlify. En GitHub Pages: Settings, Pages, rama `main`, carpeta `/ (root)`.

## Videos listos para compartir

- `video/tarjeta-vertical.mp4`: 1080×1920, para WhatsApp y estados.
- `video/tarjeta-horizontal.mp4`: 1920×1080, para televisor o computador.

## Cambiar los mensajes

Las bendiciones están en la lista `BLESS` de `index.html`; el saludo final, en `greet`.

## Exportar a video

    npm i --no-save playwright-core
    node tools/video.mjs tarjeta-vertical.mp4 1080 1920
    node tools/video.mjs tarjeta-horizontal.mp4 1920 1080

Necesita Google Chrome y ffmpeg.

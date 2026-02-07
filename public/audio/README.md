# Música (placeholder)

El reproductor está configurado para cargar:

- `/audio/love.mp3`

## Cómo reemplazar

1. Coloca tu archivo de música en esta carpeta como `love.mp3`.
2. Asegúrate de que sea un audio ligero (ideal < 3–5MB para carga rápida).
3. Opcional: cambia el nombre/ruta en `src/components/islands/MusicPlayer.tsx` (`DEFAULT_SRC`).

## Nota sobre autoplay

En iOS/Safari y muchos navegadores móviles, **el autoplay con sonido suele bloquearse** hasta que el usuario toque la pantalla. Por eso mostramos un texto sutil pidiendo tocar **Play** si es necesario.


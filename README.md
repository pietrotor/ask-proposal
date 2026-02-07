# Ask Novia 💜 (Astro + Tailwind)

Página romántica (SSG) para pedirle a alguien ser novios nuevamente.

## Correr el proyecto

```bash
npm install
npm run dev
```

Build estático:

```bash
npm run build
npm run preview
```

## Personalización rápida

- **Nombre en Hero**: `src/components/Hero.astro` (`toName`)
- **Tu nombre en Footer**: `src/components/Footer.astro` (`fromName`)
- **Fotos**: reemplaza `src/assets/images/photo-*.svg` por tus fotos (ideal `.jpg/.png/.webp`).
  - Si cambias a fotos reales, conserva proporciones cuadradas o ajusta el grid en `src/components/PhotoGallery.astro`.
- **Música**: coloca `public/audio/love.mp3` (ver `public/audio/README.md`)

## Animaciones

- **Scroll reveal**: AOS + fallback con `IntersectionObserver` (`src/components/islands/AOSInit.tsx` y `ScrollRevealInit.tsx`)
- **Pétalos/corazones**: canvas (`src/components/islands/FloatingPetals.tsx`)
- **Confetti**: `canvas-confetti` al presionar **Sí** (`FinalQuestion.tsx`)


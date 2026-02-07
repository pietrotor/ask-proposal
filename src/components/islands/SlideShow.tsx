import { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';

/* ── config ─────────────────────────────────────────────────── */
const TO_NAME = 'Daira';
const FROM_NAME = 'Pietro';

/* Each "whisper" is a phrase that appears one at a time, full-screen centered. */
const whispers: { text: string; small?: string; emoji?: string }[] = [
  { text: 'La distancia no ha cambiado lo que siento por ti.', emoji: '💜' },
  { text: 'Cada día confirma que quiero estar contigo.', small: 'Y construir algo hermoso juntos.' },
  { text: 'Tu risa me arregla el día.', emoji: '✨' },
  { text: 'No importan los kilómetros,', small: 'porque mi corazón está donde tú estás.' },
  { text: 'Me encanta tu forma de cuidar.', small: 'Incluso a la distancia.', emoji: '🤍' },
  { text: 'Contigo el mundo se siente en calma.', small: 'Y no quiero esa paz con nadie más.' },
  { text: 'Si alguna vez dudé,', small: 'hoy no: te elijo. Y te vuelvo a elegir.', emoji: '💫' },
];

/* ── helpers ────────────────────────────────────────────────── */
const TOTAL_SLIDES = 4; // hero · message · question · celebration

function cls(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

/* ── component ──────────────────────────────────────────────── */
export default function SlideShow() {
  const [slide, setSlide] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const [thinkMsg, setThinkMsg] = useState(false);

  /* whisper (message) state */
  const [activeWhisper, setActiveWhisper] = useState(0);
  const [whisperVisible, setWhisperVisible] = useState(true);

  const reduceMotion = useMemo(
    () =>
      typeof window !== 'undefined'
        ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        : false,
    [],
  );

  const today = useMemo(
    () =>
      new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    [],
  );

  /* ── transitions ──────────────────────────────────────────── */
  const goTo = useCallback(
    (target: number) => {
      if (transitioning || target === slide || target < 0 || target >= TOTAL_SLIDES) return;
      setTransitioning(true);
      setTimeout(() => {
        setSlide(target);
        setTransitioning(false);
      }, 500);
    },
    [transitioning, slide],
  );

  const next = useCallback(() => {
    if (slide < TOTAL_SLIDES - 1) goTo(slide + 1);
  }, [slide, goTo]);

  /* ── slide-specific effects ───────────────────────────────── */
  useEffect(() => {
    if (slide === 1) {
      setActiveWhisper(0);
      setWhisperVisible(true);
    }
  }, [slide]);

  const advanceWhisper = () => {
    if (activeWhisper >= whispers.length - 1) {
      next();
      return;
    }
    setWhisperVisible(false);
    setTimeout(() => {
      setActiveWhisper((prev) => prev + 1);
      setWhisperVisible(true);
    }, 450);
  };

  /* ── confetti ─────────────────────────────────────────────── */
  const blast = () => {
    if (reduceMotion) return;
    const duration = 2500;
    const end = Date.now() + duration;
    const tick = () => {
      confetti({
        particleCount: 5,
        startVelocity: 22,
        spread: 70,
        ticks: 120,
        origin: { x: Math.random() * 0.4 + 0.3, y: Math.random() * 0.3 + 0.2 },
        colors: ['#8B5CF6', '#A78BFA', '#C4B5FD', '#FFE4E6', '#D4AF37', '#FECDD3'],
      });
      if (Date.now() < end) requestAnimationFrame(tick);
    };
    tick();
  };

  const onYes = () => {
    setCelebrated(true);
    blast();
    window.dispatchEvent(new CustomEvent('romance:celebrate'));
    setTimeout(() => goTo(3), 800);
  };

  const onThink = () => setThinkMsg(true);

  /* ── render helpers ───────────────────────────────────────── */
  const dotNav = (
    <div className="pb-safe fixed bottom-0 left-0 right-0 z-50 flex items-center justify-center gap-2.5 py-4" aria-hidden="true">
      {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
        <button
          key={i}
          onClick={() => {
            if (i === 3 && !celebrated) return;
            goTo(i);
          }}
          className={cls(
            'h-2.5 min-w-[10px] rounded-full transition-all duration-500',
            i === slide ? 'w-7 bg-white shadow-lg shadow-white/30' : 'w-2.5 bg-white/35 active:bg-white/60',
          )}
          aria-label={`Ir a sección ${i + 1}`}
          /* bigger tap target via padding */
          style={{ padding: '10px 0', margin: '-10px 0' }}
        />
      ))}
    </div>
  );

  const continueBtn = (label = 'Continuar', onClick?: () => void) => (
    <button
      type="button"
      onClick={onClick ?? next}
      className="group mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary-700 shadow-lg shadow-black/15 transition active:scale-95 hover:-translate-y-0.5 hover:bg-white/95 sm:mt-8 sm:px-7 sm:py-3.5"
    >
      {label}
      <svg
        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m9 18 6-6-6-6" />
      </svg>
    </button>
  );

  /* ── slides ───────────────────────────────────────────────── */
  const slideContent = () => {
    switch (slide) {
      /* ═══ HERO ═══ */
      case 0:
        return (
          <div className="flex min-h-[100svh] flex-col items-center justify-center px-6 pb-20 text-center text-white">
            {/* glow blobs — smaller on mobile */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -left-16 h-48 w-48 rounded-full bg-white/20 blur-3xl sm:-top-24 sm:-left-24 sm:h-72 sm:w-72"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-rose-light/30 blur-3xl sm:-bottom-28 sm:-right-28 sm:h-96 sm:w-96"
            />

            <p className="relative mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/85 ring-1 ring-white/20 sm:px-4 sm:py-2 sm:text-sm">
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-rose-light sm:h-2 sm:w-2" />
              Quiero escribir algo contigo
            </p>

            <h1 className="relative font-serif text-[2rem] leading-tight sm:text-5xl md:text-6xl">
              Para ti,{' '}
              <span className="bg-gradient-to-r from-primary-200 to-primary-300 bg-clip-text text-transparent">
                {TO_NAME}
              </span>
            </h1>

            <p className="relative mt-4 max-w-xs text-sm leading-relaxed text-white/80 sm:mt-6 sm:max-w-xl sm:text-lg">
              Tengo algo que preguntarte. Pero antes… déjame decirte algo.
            </p>

            {continueBtn('Empezar')}

            <div className="relative mt-8 flex flex-col items-center gap-1.5 text-white/50 sm:mt-12 sm:gap-2">
              <span className="text-[10px] uppercase tracking-[0.22em] sm:text-xs">toca para continuar</span>
              <span className={cls('inline-block', !reduceMotion && 'animate-bounce-slow')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="sm:h-5 sm:w-5">
                  <path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </div>
        );

      /* ═══ MESSAGE (whispers) ═══ */
      case 1: {
        const w = whispers[activeWhisper];
        return (
          <button
            type="button"
            onClick={advanceWhisper}
            className="flex min-h-[100svh] w-full cursor-pointer flex-col items-center justify-center px-6 pb-24 text-center text-white focus:outline-none"
            aria-label={activeWhisper < whispers.length - 1 ? 'Siguiente frase' : 'Ir a la pregunta'}
          >
            {/* ambient glows — sized for mobile */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/4 left-1/4 h-40 w-40 rounded-full bg-primary-400/15 blur-3xl sm:h-64 sm:w-64"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1/4 right-1/4 h-44 w-44 rounded-full bg-rose-light/10 blur-3xl sm:h-72 sm:w-72"
            />

            {/* the whisper */}
            <div
              className={cls(
                'relative max-w-xs px-2 transition-all duration-500 sm:max-w-lg sm:px-0',
                whisperVisible
                  ? 'translate-y-0 scale-100 opacity-100'
                  : 'translate-y-6 scale-95 opacity-0',
              )}
            >
              {w.emoji && (
                <span className={cls('mb-3 inline-block text-3xl sm:mb-5 sm:text-5xl', !reduceMotion && 'animate-float')}>
                  {w.emoji}
                </span>
              )}

              <p className="font-serif text-2xl leading-snug sm:text-4xl md:text-5xl">
                {w.text}
              </p>

              {w.small && (
                <p className="mt-3 text-base text-white/65 sm:mt-4 sm:text-xl">
                  {w.small}
                </p>
              )}
            </div>

            {/* progress + hint */}
            <div className="absolute bottom-20 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 sm:bottom-20 sm:gap-3">
              <div className="flex gap-1.5">
                {whispers.map((_, i) => (
                  <span
                    key={i}
                    className={cls(
                      'h-1 rounded-full transition-all duration-400 sm:h-1.5',
                      i === activeWhisper ? 'w-4 bg-white sm:w-5' : i < activeWhisper ? 'w-1 bg-white/50 sm:w-1.5' : 'w-1 bg-white/20 sm:w-1.5',
                    )}
                  />
                ))}
              </div>
              <span className="text-[10px] text-white/35 sm:text-xs">
                {activeWhisper < whispers.length - 1 ? 'toca para continuar' : 'toca para la pregunta'}
              </span>
            </div>
          </button>
        );
      }

      /* ═══ QUESTION ═══ */
      case 2:
        return (
          <div className="flex min-h-[100svh] flex-col items-center justify-center px-6 pb-20 text-center text-white">
            <div aria-hidden="true" className="pointer-events-none absolute top-1/4 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full bg-primary-500/20 blur-3xl sm:h-80 sm:w-80" />

            <p className="relative mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] ring-1 ring-white/20 sm:px-4 sm:py-2 sm:text-xs">
              El final que quiero
            </p>

            <h2 className="relative font-serif text-[1.75rem] leading-tight sm:text-5xl md:text-6xl">
              ¿Quieres ser mi novia otra vez?
            </h2>
            <p className="relative mx-auto mt-3 max-w-xs text-sm text-white/75 sm:mt-5 sm:max-w-md sm:text-base">
              No por costumbre. Por elección. Por amor. Por nosotros.
            </p>

            {/* Buttons — stacked on mobile, row on sm+ */}
            <div className="relative mt-8 flex flex-col items-center gap-3 sm:mt-10 sm:gap-4">
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onYes}
                  className={cls(
                    'relative rounded-2xl px-8 py-4 text-base font-bold shadow-lg transition sm:px-10 sm:py-5 sm:text-lg',
                    'bg-gradient-to-r from-primary-400 to-primary-600 text-white shadow-black/20',
                    'active:scale-95 hover:-translate-y-0.5 hover:shadow-xl',
                    celebrated ? 'ring-2 ring-gold-light/80' : 'ring-1 ring-white/20',
                  )}
                >
                  Sí 💜
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 -top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold-light text-sm text-slate-900 shadow-sm sm:-right-3 sm:-top-3 sm:h-8 sm:w-8"
                  >
                    ✨
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onThink}
                  className="rounded-2xl bg-white/10 px-5 py-3 text-xs font-semibold text-white ring-1 ring-white/25 transition active:scale-95 hover:bg-white/15 sm:px-6 sm:py-4 sm:text-sm"
                >
                  Necesito pensarlo
                </button>
              </div>

              {thinkMsg && !celebrated && (
                <p className="animate-fade-in rounded-2xl bg-white/10 px-4 py-2.5 text-xs text-white ring-1 ring-white/20 sm:px-5 sm:py-3 sm:text-sm">
                  La única respuesta correcta es "Sí" 😉
                </p>
              )}

              {!celebrated && !thinkMsg && (
                <p className="text-xs text-white/50 sm:text-sm">Respira… y elige con el corazón.</p>
              )}
            </div>
          </div>
        );

      /* ═══ CELEBRATION ═══ */
      case 3:
        return (
          <div className="flex min-h-[100svh] flex-col items-center justify-center px-6 pb-20 text-center text-white">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-radial from-primary-400/20 via-transparent to-transparent" />

            <div className="relative">
              <span className={cls('mb-4 inline-block text-5xl sm:mb-6 sm:text-7xl', !reduceMotion && 'animate-heart-beat')}>
                💜
              </span>

              <h2 className="font-serif text-[1.75rem] leading-tight sm:text-5xl md:text-6xl">
                ¡Sabía que dirías que sí!
              </h2>

              <p className="mx-auto mt-4 max-w-xs text-base text-white/80 sm:mt-6 sm:max-w-md sm:text-lg">
                Prometo cuidarte bonito, escucharte siempre y hacer equipo contigo.
              </p>

              <div className="mx-auto mt-8 max-w-[17rem] rounded-2xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-sm sm:mt-10 sm:max-w-sm sm:rounded-3xl sm:p-6">
                <p className="font-serif text-xl text-white sm:text-2xl">Con todo mi amor,</p>
                <p className="mt-1 text-base font-semibold text-primary-300 sm:text-lg">{FROM_NAME}</p>
                <p className="mt-3 text-xs text-white/60 sm:mt-4 sm:text-sm">
                  {today} · &ldquo;El amor también sabe volver a empezar.&rdquo;
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  /* background per slide */
  const bgClass = (() => {
    switch (slide) {
      case 0:
        return 'bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500';
      case 1:
        return 'bg-gradient-to-br from-primary-900 via-slate-900 to-primary-950';
      case 2:
        return 'bg-gradient-to-br from-slate-950 via-primary-900 to-primary-800';
      case 3:
        return 'bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600';
      default:
        return 'bg-cream';
    }
  })();

  return (
    <>
      <div
        className={cls(
          'fixed inset-0 z-10 overflow-hidden transition-colors duration-700',
          bgClass,
        )}
      >
        <div className="pointer-events-none absolute inset-0 opacity-20 bg-grain" aria-hidden="true" />

        <div
          className={cls(
            'relative z-10 h-full w-full transition-all duration-500',
            transitioning ? 'scale-95 opacity-0' : 'scale-100 opacity-100',
          )}
        >
          {slideContent()}
        </div>
      </div>

      {dotNav}
    </>
  );
}

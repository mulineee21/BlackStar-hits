import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDownRight, Play } from 'lucide-react';
import { getSiteAssetUrl, useSiteContent } from '../data/useSiteContent';

export function HeroSection() {
  const { content } = useSiteContent();
  const containerRef = useRef<HTMLElement>(null);
  const [imgError, setImgError] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-scrubbed filmic parallax & dual neon spotlight drift
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.16]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.08]);
  const redBeamX = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const blueBeamX = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="inicio"
      ref={containerRef}
      className="relative bg-[#040406] text-[#ECECF0] pt-16 overflow-hidden"
    >
      {/* Main cinematic stage frame */}
      <div className="relative min-h-[82vh] lg:min-h-[86vh] flex items-end">
        {/* Scroll-scrubbed background stage visual */}
        <motion.div
          style={{ scale: bgScale, y: bgY }}
          className="absolute inset-0 will-change-transform"
        >
          {!imgError ? (
            <img
              src={getSiteAssetUrl(content?.heroImage ?? 'img/WELCOME.webp')}
              alt="Black Star Hits actuando en directo bajo focos rojo oscuro y azul cobalto"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center brightness-[0.84] contrast-[1.08]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1A0408] via-[#040406] to-[#051026]" />
          )}

          {/* Measured darker contrast scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#040406] via-[#040406]/70 to-[#040406]/45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#040406]/92 via-[#040406]/50 to-transparent"
          />
        </motion.div>

        {/* Scroll-reactive Deep Crimson & Midnight Cobalt stage beams */}
        <motion.div
          aria-hidden="true"
          style={{ x: redBeamX }}
          className="pointer-events-none absolute -top-24 -left-24 w-[440px] h-[440px] rounded-full bg-[#991B1B]/25 blur-[130px] will-change-transform"
        />
        <motion.div
          aria-hidden="true"
          style={{ x: blueBeamX }}
          className="pointer-events-none absolute -top-20 right-0 w-[440px] h-[440px] rounded-full bg-[#1E3A8A]/28 blur-[130px] will-change-transform"
        />

        {/* Foreground editorial content */}
        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
          className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pb-14 pt-24 sm:pb-20 will-change-transform"
        >
          <div className="max-w-3xl">
            {/* Clean unboxed metadata kicker */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-mono tracking-wide mb-4"
            >
              <span className="text-[#EF4444] font-medium">Cataluña</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="text-[#3B82F6] font-medium">Rock &amp; Heavy Clásico</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="text-[#A1A1AA]">Años 70 y 80</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-extrabold uppercase tracking-tight text-[#ECECF0] leading-[0.9] text-balance"
              style={{ fontSize: 'clamp(3.25rem, 7.2vw, 6.5rem)' }}
            >
              El rugido{' '}
              <span className="text-[#DC2626]">eléctrico</span> del rock en directo.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base sm:text-lg text-[#C4C4CC] max-w-2xl leading-relaxed"
            >
              Cinco músicos sobre el escenario reviviendo sin concesiones los grandes himnos de
              Led Zeppelin, AC/DC, Black Sabbath, Kiss y Scorpions a todo volumen.
            </motion.p>

            {/* Primary Dark Crimson CTA + Secondary Deep Cobalt CTA */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => scrollToSection('#conciertos')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#991B1B] text-white rounded-md hover:bg-[#B91C1C] neon-red-glow transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040406] focus-visible:ring-[#2563EB]"
              >
                <span>Ver próximos conciertos</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('#repertorio')}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#ECECF0] border border-[#1D4ED8] bg-[#1E3A8A]/35 rounded-md hover:bg-[#1D4ED8]/55 neon-blue-glow transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <Play className="w-4 h-4 text-[#3B82F6] fill-current" />
                <span>Explorar repertorio</span>
              </button>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Full-width 4-column rock specs strip below hero */}
      <div className="border-y border-white/10 bg-[#06070B]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          <div className="py-5 pr-4 lg:pr-8">
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#DC2626] tabular-nums">
              05
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
              Músicos en formación clásica
            </p>
          </div>
          <div className="py-5 pl-4 lg:px-8">
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#2563EB] tabular-nums">
              70s–80s
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
              Sonido valvular sin filtros
            </p>
          </div>
          <div className="py-5 pr-4 lg:px-8">
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#DC2626] tabular-nums">
              +25
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
              Himnos de estadio en directo
            </p>
          </div>
          <div className="py-5 pl-4 lg:pl-8">
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#2563EB] tabular-nums">
              BCN · VALLÈS
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
              Salas y festivales en Cataluña
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

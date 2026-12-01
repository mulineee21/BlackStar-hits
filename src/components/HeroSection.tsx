import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDownRight, Play } from 'lucide-react';
import { HERO_IMAGE } from '../data/bandData';

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const [imgError, setImgError] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-scrubbed filmic parallax & opacity drift (compositor properties only)
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.15]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.1]);

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="inicio"
      ref={containerRef}
      className="relative bg-[#070709] text-[#F4F1EA] pt-16 overflow-hidden"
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
              src={HERO_IMAGE}
              alt="Black Star Hits actuando en directo bajo focos ámbar y amplificadores Marshall"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#19120B] via-[#0B0B0E] to-[#070709]" />
          )}
          {/* Measured contrast scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/65 to-[#070709]/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#070709]/85 via-[#070709]/35 to-transparent"
          />
        </motion.div>

        {/* Foreground editorial content */}
        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
          className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pb-14 pt-24 sm:pb-20 will-change-transform"
        >
          <div className="max-w-3xl">
            {/* Clean unboxed metadata kicker with typographic separators */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-mono tracking-wide text-[#E87A24] mb-4"
            >
              <span>Cataluña</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>Rock &amp; Heavy Clásico</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>Años 70 y 80</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-bold tracking-tight text-[#F4F1EA] leading-[0.95] text-balance"
              style={{ fontSize: 'clamp(2.85rem, 6.2vw, 5.75rem)' }}
            >
              El rugido eterno del rock en directo.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base sm:text-lg text-[#D4D4D8] max-w-2xl leading-relaxed"
            >
              Cinco músicos sobre el escenario reviviendo sin concesiones los grandes himnos de
              Led Zeppelin, AC/DC, Black Sabbath, Kiss y Scorpions en cada sala y festival.
            </motion.p>

            {/* Primary CTA + Secondary action */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-5"
            >
              <button
                type="button"
                onClick={() => scrollToSection('#conciertos')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#E87A24] text-[#070709] rounded-md hover:bg-[#F59E0B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070709] focus-visible:ring-[#E87A24]"
              >
                <span>Ver próximos conciertos</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('#repertorio')}
                className="inline-flex items-center gap-2 py-3 text-sm font-medium text-[#F4F1EA] hover:text-[#E87A24] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87A24] rounded-sm"
              >
                <Play className="w-4 h-4 text-[#E87A24]" />
                <span>Explorar repertorio interactivo</span>
              </button>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Full-width 4-column editorial metrics strip below hero */}
      <div className="border-y border-white/10 bg-[#0A0A0D]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          <div className="py-5 pr-4 lg:pr-8">
            <p className="font-mono text-2xl sm:text-3xl font-medium text-[#F4F1EA] tabular-nums">
              05
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
              Músicos en formación clásica
            </p>
          </div>
          <div className="py-5 pl-4 lg:px-8">
            <p className="font-mono text-2xl sm:text-3xl font-medium text-[#F4F1EA] tabular-nums">
              70s–80s
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
              Sonido analógico y válvulas
            </p>
          </div>
          <div className="py-5 pr-4 lg:px-8">
            <p className="font-mono text-2xl sm:text-3xl font-medium text-[#E87A24] tabular-nums">
              +25
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
              Himnos en repertorio vivo
            </p>
          </div>
          <div className="py-5 pl-4 lg:pl-8">
            <p className="font-mono text-2xl sm:text-3xl font-medium text-[#F4F1EA] tabular-nums">
              BCN · VALLÈS
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
              Directos por toda Cataluña
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

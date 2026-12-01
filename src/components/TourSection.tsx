import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { MapPin, Clock, Ticket, X } from 'lucide-react';
import { TOUR_DATES, type TourDate } from '../data/bandData';

type CityFilter = 'Todos' | 'Barcelona' | 'Sabadell' | 'Calella' | 'Terrassa';

export function TourSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [cityFilter, setCityFilter] = useState<CityFilter>('Todos');
  const [selectedConcert, setSelectedConcert] = useState<TourDate | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-driven editorial marquee ribbon drift
  const marqueeX = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedConcert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const cities: CityFilter[] = ['Todos', 'Sabadell', 'Calella', 'Barcelona', 'Terrassa'];

  const filteredDates =
    cityFilter === 'Todos'
      ? TOUR_DATES
      : TOUR_DATES.filter((item) => item.city === cityFilter);

  return (
    <section
      id="conciertos"
      ref={sectionRef}
      className="relative bg-[#F3EFE6] text-[#111113] py-24 sm:py-32 overflow-hidden"
    >
      {/* Scroll-driven typographic tour ribbon (Shifting Color Ground transition) */}
      <div className="border-y border-[#111113]/15 py-3 mb-16 overflow-hidden">
        <motion.div
          style={{ x: marqueeX }}
          className="flex items-center gap-8 whitespace-nowrap font-mono text-xs sm:text-sm tracking-wide text-[#52525B] will-change-transform"
        >
          <span>Sabadell · SAM Fest</span>
          <span aria-hidden="true">/</span>
          <span>Calella · Bar Ingeni</span>
          <span aria-hidden="true">/</span>
          <span>Barcelona · Poblenou</span>
          <span aria-hidden="true">/</span>
          <span>Terrassa · Parc Vallparadís</span>
          <span aria-hidden="true">/</span>
          <span>Rock &amp; Heavy Clásico en Directo</span>
          <span aria-hidden="true">/</span>
          <span>Sabadell · SAM Fest</span>
          <span aria-hidden="true">/</span>
          <span>Calella · Bar Ingeni</span>
          <span aria-hidden="true">/</span>
          <span>Barcelona · Poblenou</span>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header & City Filter Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#111113]/15"
        >
          <div>
            <p className="font-mono text-xs sm:text-sm text-[#C2410C] font-medium tracking-wide mb-3">
              03. Agenda de Directos
            </p>
            <h2
              className="font-display font-bold tracking-tight text-[#111113] leading-[0.98] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}
            >
              Próximos conciertos en Cataluña.
            </h2>
          </div>

          {/* Interactive City Filter Segmented Buttons */}
          <div
            role="group"
            aria-label="Filtrar conciertos por ciudad"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#E6E0D3] rounded-lg"
          >
            {cities.map((city) => {
              const isActive = cityFilter === city;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setCityFilter(city)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] ${
                    isActive
                      ? 'bg-[#111113] text-[#F3EFE6] shadow-sm'
                      : 'text-[#3F3F46] hover:text-[#111113]'
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Concert Rows */}
        <div className="divide-y divide-[#111113]/15 border-b border-[#111113]/15">
          {filteredDates.map((concert, idx) => (
            <motion.article
              key={concert.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center"
            >
              {/* Tabular Date Column */}
              <div className="md:col-span-3 flex items-baseline gap-3">
                <span className="font-display text-4xl sm:text-5xl font-bold text-[#111113] tabular-nums leading-none">
                  {concert.day}
                </span>
                <div className="font-mono text-xs text-[#52525B] tabular-nums">
                  <p className="font-semibold text-[#C2410C]">{concert.month} {concert.year}</p>
                  <p>{concert.time} h</p>
                </div>
              </div>

              {/* Venue & Unboxed Metadata */}
              <div className="md:col-span-6">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111113]">
                  {concert.venue}
                </h3>
                <p className="mt-1 text-sm sm:text-base font-medium text-[#27272A]">
                  {concert.eventTitle}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-mono text-[#52525B]">
                  <span>{concert.city}</span>
                  <span aria-hidden="true">·</span>
                  <span>{concert.format}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C2410C] font-medium">{concert.access}</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="md:col-span-3 flex md:justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedConcert(concert)}
                  className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold bg-[#111113] text-[#F3EFE6] rounded-md hover:bg-[#C2410C] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C]"
                >
                  Detalles de la sala
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Venue & Concert Details Modal */}
      <AnimatePresence>
        {selectedConcert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedConcert(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="concert-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#F3EFE6] text-[#111113] border border-[#111113]/20 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#111113]/15">
                <span className="font-mono text-xs text-[#C2410C] font-medium tabular-nums">
                  {selectedConcert.day} {selectedConcert.month} {selectedConcert.year} · {selectedConcert.city}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedConcert(null)}
                  aria-label="Cerrar detalles"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#52525B] hover:text-[#111113] hover:bg-[#111113]/5 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div>
                  <h3
                    id="concert-modal-title"
                    className="font-display text-3xl font-bold text-[#111113]"
                  >
                    {selectedConcert.venue}
                  </h3>
                  <p className="mt-1 text-base font-medium text-[#3F3F46]">
                    {selectedConcert.eventTitle}
                  </p>
                </div>

                <p className="text-sm text-[#3F3F46] leading-relaxed">{selectedConcert.notes}</p>

                <div className="pt-4 border-t border-[#111113]/15 space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#C2410C] mt-0.5 shrink-0" />
                    <span>{selectedConcert.address}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <Clock className="w-4 h-4 text-[#C2410C] shrink-0" />
                    <span>Inicio del concierto: {selectedConcert.time} h</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Ticket className="w-4 h-4 text-[#C2410C] shrink-0" />
                    <span>{selectedConcert.access} · {selectedConcert.format}</span>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedConcert(null)}
                    className="px-4 py-2 text-xs font-medium text-[#3F3F46] hover:text-[#111113] cursor-pointer"
                  >
                    Cerrar
                  </button>
                  <a
                    href="#contratacion"
                    onClick={() => setSelectedConcert(null)}
                    className="px-5 py-2.5 text-xs font-semibold bg-[#111113] text-[#F3EFE6] rounded-md hover:bg-[#C2410C] transition-colors whitespace-nowrap"
                  >
                    Consultar lista o reservas
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

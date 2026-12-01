import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { MapPin, Clock, Ticket, Navigation, X } from 'lucide-react';
import staticConcerts from '../../data/concerts.json';
import { isTourDateList, type TourDate } from '../data/tourTypes';

type CityFilter = string;

export function TourSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [cityFilter, setCityFilter] = useState<CityFilter>('Todos');
  const [selectedConcert, setSelectedConcert] = useState<TourDate | null>(null);
  const [tourDates, setTourDates] = useState<TourDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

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

  useEffect(() => {
    if (!import.meta.env.DEV) {
      if (isTourDateList(staticConcerts)) {
        setTourDates(staticConcerts);
      } else {
        setLoadError('La lista de conciertos integrada no tiene un formato válido.');
      }
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const loadTourDates = async () => {
      try {
        const response = await fetch('/api/concerts', { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`No se pudieron cargar los conciertos (HTTP ${response.status}).`);
        }

        const data: unknown = await response.json();
        if (!isTourDateList(data)) {
          throw new Error('La lista de conciertos recibida no tiene un formato válido.');
        }
        setTourDates(data);
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadError(error instanceof Error ? error.message : 'No se pudieron cargar los conciertos.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadTourDates();
    return () => controller.abort();
  }, []);

  const cities: CityFilter[] = ['Todos', ...new Set(tourDates.map((item) => item.city))];

  const filteredDates =
    cityFilter === 'Todos'
      ? tourDates
      : tourDates.filter((item) => item.city === cityFilter);

  return (
    <section
      id="conciertos"
      ref={sectionRef}
      className="relative bg-[#05070D] text-[#ECECF0] py-24 sm:py-32 overflow-hidden border-t border-white/10"
    >
      {/* Scroll-driven dark crimson & cobalt tour ribbon */}
      <div className="border-y border-white/10 bg-[#040406] py-3 mb-16 overflow-hidden">
        <motion.div
          style={{ x: marqueeX }}
          className="flex items-center gap-8 whitespace-nowrap font-mono text-xs sm:text-sm tracking-wide text-[#A1A1AA] will-change-transform"
        >
          <span className="text-[#EF4444]">Sabadell · SAM Fest</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#3B82F6]">Calella · Bar Ingeni</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#EF4444]">Barcelona · Poblenou</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#3B82F6]">Terrassa · Parc Vallparadís</span>
          <span aria-hidden="true">/</span>
          <span>Rock &amp; Heavy Clásico en Directo</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#EF4444]">Sabadell · SAM Fest</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#3B82F6]">Calella · Bar Ingeni</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#EF4444]">Barcelona · Poblenou</span>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header & City Filter Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/10"
        >
          <div>
            <p className="font-mono text-xs sm:text-sm text-[#EF4444] font-medium tracking-wide mb-3">
              03. Agenda de Directos
            </p>
            <h2
              className="font-display font-extrabold uppercase tracking-tight text-[#ECECF0] leading-[0.94] text-balance"
              style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)' }}
            >
              Conciertos en <span className="text-[#2563EB]">Cataluña</span>.
            </h2>
          </div>

          {/* Interactive City Filter Segmented Buttons */}
          <div
            role="group"
            aria-label="Filtrar conciertos por ciudad"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#090C16] border border-white/10 rounded-lg"
          >
            {cities.map((city) => {
              const isActive = cityFilter === city;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setCityFilter(city)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    isActive
                      ? 'bg-[#1D4ED8] text-white font-semibold'
                      : 'text-[#A1A1AA] hover:text-[#ECECF0]'
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Concert Rows */}
        <div className="divide-y divide-white/10 border-b border-white/10">
          {loading ? (
            <p className="py-8 text-sm text-[#A1A1AA]">Cargando conciertos...</p>
          ) : loadError ? (
            <p role="alert" className="py-8 text-sm text-[#EF4444]">
              {loadError}
            </p>
          ) : filteredDates.length === 0 ? (
            <p className="py-8 text-sm text-[#A1A1AA]">Todavía no hay conciertos en esta ciudad.</p>
          ) : (
            filteredDates.map((concert, idx) => (
            <motion.article
              key={concert.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: concert.completed ? 0.55 : 1, y: 0 }}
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
                <span className="font-display text-5xl sm:text-6xl font-extrabold text-[#DC2626] tabular-nums leading-none">
                  {concert.day}
                </span>
                <div className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                  <p className="font-semibold text-[#ECECF0]">{concert.month} {concert.year}</p>
                  <p className="text-[#3B82F6]">{concert.time} h</p>
                </div>
              </div>

              {/* Venue & Unboxed Metadata */}
              <div className="md:col-span-6">
                <h3
                  className={`font-display text-3xl sm:text-4xl font-bold uppercase text-[#ECECF0] ${
                    concert.completed ? 'line-through decoration-white/40 decoration-1' : ''
                  }`}
                >
                  {concert.venue}
                </h3>
                <p
                  className={`mt-1 text-sm sm:text-base font-medium text-[#C4C4CC] ${
                    concert.completed ? 'line-through decoration-white/40 decoration-1' : ''
                  }`}
                >
                  {concert.eventTitle}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-mono text-[#A1A1AA]">
                  <span className="text-[#3B82F6]">{concert.city}</span>
                  <span aria-hidden="true">·</span>
                  <span>{concert.format}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#EF4444] font-medium">{concert.access}</span>
                  {concert.completed && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#71717A]">Finalizado</span>
                    </>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="md:col-span-3 flex md:justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedConcert(concert)}
                  className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold border border-[#1D4ED8] text-[#ECECF0] bg-[#1E3A8A]/35 rounded-md hover:bg-[#1D4ED8] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  Detalles de la sala
                </button>
              </div>
            </motion.article>
            ))
          )}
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
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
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
              className="w-full max-w-lg bg-[#080B14] text-[#ECECF0] border border-white/15 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <span className="font-mono text-xs text-[#EF4444] font-medium tabular-nums">
                  {selectedConcert.day} {selectedConcert.month} {selectedConcert.year} · {selectedConcert.city}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedConcert(null)}
                  aria-label="Cerrar detalles"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#A1A1AA] hover:text-[#ECECF0] hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div>
                  <h3
                    id="concert-modal-title"
                    className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#ECECF0]"
                  >
                    {selectedConcert.venue}
                  </h3>
                  <p className="mt-1 text-base font-medium text-[#3B82F6]">
                    {selectedConcert.eventTitle}
                  </p>
                </div>

                <p className="text-sm text-[#C4C4CC] leading-relaxed">{selectedConcert.notes}</p>

                <div className="pt-4 border-t border-white/10 space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0" />
                    <span>{selectedConcert.address}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <Clock className="w-4 h-4 text-[#3B82F6] shrink-0" />
                    <span>Inicio del concierto: {selectedConcert.time} h</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Ticket className="w-4 h-4 text-[#DC2626] shrink-0" />
                    <span>{selectedConcert.access} · {selectedConcert.format}</span>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedConcert(null)}
                    className="px-4 py-2 text-xs font-medium text-[#A1A1AA] hover:text-[#ECECF0] cursor-pointer"
                  >
                    Cerrar
                  </button>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedConcert.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#991B1B] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C] whitespace-nowrap"
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    Cómo ir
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

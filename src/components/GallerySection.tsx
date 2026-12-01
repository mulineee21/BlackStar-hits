import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import { GALLERY_PHOTOS } from '../data/bandData';

export function GallerySection() {
  const galleryRef = useRef<HTMLElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ['start end', 'end start'],
  });

  // Subtle parallax depth offset across gallery rows
  const subtleLift = useTransform(scrollYProgress, [0, 1], [24, -24]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx]);

  const activePhoto = lightboxIdx !== null ? GALLERY_PHOTOS[lightboxIdx] : null;

  return (
    <section
      id="galeria"
      ref={galleryRef}
      className="relative bg-[#070709] text-[#F4F1EA] py-24 sm:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/10"
        >
          <div>
            <p className="font-mono text-xs sm:text-sm text-[#E87A24] tracking-wide mb-3">
              04. Archivo Fotográfico
            </p>
            <h2
              className="font-display font-bold tracking-tight text-[#F4F1EA] leading-[0.98] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}
            >
              Sudor, válvulas y humo sobre las tablas.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#A1A1AA] max-w-md leading-relaxed">
            Instantes capturados en conciertos por Barcelona, Sabadell y Calella. Haz clic en
            cualquier fotografía para abrir el visor completo.
          </p>
        </motion.div>

        {/* Media-first Bento Grid */}
        <motion.div
          style={{ y: subtleLift }}
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 will-change-transform"
        >
          {GALLERY_PHOTOS.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.07,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`${item.spanClass} group relative rounded-2xl overflow-hidden bg-[#101014] border border-white/10 hover:border-[#E87A24]/60 transition-colors duration-200 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87A24]`}
            >
              <div className={`relative w-full h-full min-h-[240px] ${item.aspectClass} overflow-hidden`}>
                {!failedImages[item.id] ? (
                  <img
                    src={item.src}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((p) => ({ ...p, [item.id]: true }))}
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#141418] p-6 text-center">
                    <Camera className="w-8 h-8 text-[#E87A24]/70 mb-2" />
                    <span className="font-display text-lg text-[#F4F1EA]">{item.title}</span>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#E87A24]">
                    <span>{item.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.year}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#F4F1EA]">
                    {item.title}
                  </h3>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-4">
              <div className="font-mono text-xs text-[#A1A1AA]">
                <span className="text-[#E87A24]">{activePhoto.location}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{activePhoto.cameraNote}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Cerrar galería"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-white/10 text-[#F4F1EA] hover:bg-[#E87A24] hover:text-[#070709] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Container */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl mx-auto w-full flex-1 flex items-center justify-center my-4"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                referrerPolicy="no-referrer"
                className="max-h-[74vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
            </div>

            {/* Bottom Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl mx-auto w-full flex items-center justify-between gap-4 pt-2 border-t border-white/10"
            >
              <div>
                <h3 className="font-display text-2xl font-bold text-[#F4F1EA]">
                  {activePhoto.title}
                </h3>
                <p className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                  {(lightboxIdx ?? 0) + 1} / {GALLERY_PHOTOS.length}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      ((lightboxIdx ?? 0) - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
                    )
                  }
                  aria-label="Foto anterior"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/15 text-[#F4F1EA] hover:border-[#E87A24] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(((lightboxIdx ?? 0) + 1) % GALLERY_PHOTOS.length)
                  }
                  aria-label="Foto siguiente"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/15 text-[#F4F1EA] hover:border-[#E87A24] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

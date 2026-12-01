import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import { getSiteAssetUrl, useSiteContent } from '../data/useSiteContent';

export function GallerySection() {
  const { content, error } = useSiteContent();
  const gallery = content?.gallery ?? [];
  const galleryRef = useRef<HTMLElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ['start end', 'end start'],
  });

  const subtleLift = useTransform(scrollYProgress, [0, 1], [24, -24]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % gallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, gallery.length]);

  const activePhoto = lightboxIdx !== null ? gallery[lightboxIdx] : null;

  return (
    <section
      id="galeria"
      ref={galleryRef}
      className="relative bg-[#040406] text-[#ECECF0] py-24 sm:py-32 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {error && (
          <p role="alert" className="mb-6 text-sm text-[#F87171]">
            {error}
          </p>
        )}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/10"
        >
          <div>
            <p className="font-mono text-xs sm:text-sm text-[#3B82F6] tracking-wide mb-3">
              04. Archivo Fotográfico
            </p>
            <h2
              className="font-display font-extrabold uppercase tracking-tight text-[#ECECF0] leading-[0.94] text-balance"
              style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)' }}
            >
              Sudor, neón y <span className="text-[#DC2626]">válvulas</span> al rojo vivo.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#A1A1AA] max-w-md leading-relaxed">
            Fotografías reales de Black Star Hits, sus integrantes y actuaciones. Haz clic en
            cualquier imagen para abrirla en grande.
          </p>
        </motion.div>

        {/* Media-first Bento Grid */}
        <motion.div
          style={{ y: subtleLift }}
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 will-change-transform"
        >
          {gallery.map((item, idx) => {
            const hoverBorder =
              idx % 2 === 0 ? 'hover:border-[#B91C1C]' : 'hover:border-[#1D4ED8]';
            const locColor = idx % 2 === 0 ? 'text-[#EF4444]' : 'text-[#3B82F6]';
            const spanClass =
              idx === 0
                ? 'md:col-span-2 md:row-span-2'
                : idx % 8 === 0
                  ? 'md:col-span-2'
                  : 'md:col-span-1';
            const aspectClass =
              idx === 0
                ? 'aspect-[16/10]'
                : idx % 5 === 0
                  ? 'aspect-[16/9]'
                  : idx % 5 === 1
                    ? 'aspect-[4/5]'
                    : 'aspect-[4/3]';
            return (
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
                className={`${spanClass} group relative rounded-2xl overflow-hidden bg-[#090A0F] border border-white/10 ${hoverBorder} transition-colors duration-200 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]`}
              >
                <div className={`relative w-full h-full min-h-[240px] ${aspectClass} overflow-hidden`}>
                  {!failedImages[item.id] ? (
                    <img
                      src={getSiteAssetUrl(item.src)}
                      alt={item.description}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((p) => ({ ...p, [item.id]: true }))}
                      className="w-full h-full object-cover object-center brightness-[0.86] contrast-[1.08] transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0C0D14] p-6 text-center">
                      <Camera className="w-8 h-8 text-[#2563EB]/70 mb-2" />
                      <span className="font-display text-xl uppercase text-[#ECECF0]">{item.title}</span>
                    </div>
                  )}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
                  />

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <div className={`flex items-center gap-2 font-mono text-xs ${locColor}`}>
                      <span>{item.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.year}</span>
                    </div>
                    <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold uppercase text-[#ECECF0]">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#C4C4CC]">{item.description}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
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
            className="fixed inset-0 z-50 bg-black/94 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="font-mono text-xs text-[#A1A1AA]">
                <span className="text-[#3B82F6]">{activePhoto.location}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{activePhoto.cameraNote}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Cerrar galería"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-white/10 text-[#ECECF0] hover:bg-[#991B1B] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl mx-auto w-full flex-1 flex items-center justify-center my-4"
            >
              <img
                src={getSiteAssetUrl(activePhoto.src)}
                alt={activePhoto.description}
                referrerPolicy="no-referrer"
                className="max-h-[74vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl mx-auto w-full flex items-center justify-between gap-4 pt-2 border-t border-white/10"
            >
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#ECECF0]">
                  {activePhoto.title}
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-[#C4C4CC]">{activePhoto.description}</p>
                <p className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                  {(lightboxIdx ?? 0) + 1} / {gallery.length}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      ((lightboxIdx ?? 0) - 1 + gallery.length) % gallery.length
                    )
                  }
                  aria-label="Foto anterior"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/15 text-[#ECECF0] hover:border-[#2563EB] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(((lightboxIdx ?? 0) + 1) % gallery.length)
                  }
                  aria-label="Foto siguiente"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/15 text-[#ECECF0] hover:border-[#B91C1C] transition-colors cursor-pointer"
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

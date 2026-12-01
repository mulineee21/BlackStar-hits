import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, X, Disc3, Music2 } from 'lucide-react';
import type { BandMember } from '../data/bandData';
import { getSiteAssetUrl, useSiteContent } from '../data/useSiteContent';

function GuitarIllustration() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#130408] via-[#06070B] to-[#040E22] p-6 relative overflow-hidden">
      <svg
        viewBox="0 0 240 180"
        className="w-full max-w-[215px]"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="120" cy="90" r="68" stroke="#1D4ED8" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="120" cy="90" r="46" stroke="#991B1B" strokeOpacity="0.45" strokeDasharray="3 4" strokeWidth="1" />
        {/* Deep Crimson & Cobalt electric guitar silhouette */}
        <path
          d="M72 132c-10 8-22 3-26-7-5-11 2-24 13-29 8-4 14-12 13-20-1-9 5-16 14-16 6 0 11 4 14 9l52-52 8 8-52 52c5 3 9 8 9 14 0 9-7 15-16 14-8-1-16 5-20 13-2 6-5 11-9 14z"
          stroke="#2563EB"
          strokeWidth="2"
          fill="#991B1B"
          fillOpacity="0.18"
        />
        <rect x="65" y="99" width="14" height="7" rx="1.5" transform="rotate(-45 65 99)" stroke="#DC2626" strokeWidth="1.4" />
        <rect x="78" y="86" width="14" height="7" rx="1.5" transform="rotate(-45 78 86)" stroke="#DC2626" strokeWidth="1.4" />
        <line x1="151" y1="21" x2="163" y2="33" stroke="#3B82F6" strokeWidth="1.8" />
      </svg>
    </div>
  );
}

function DrumsIllustration() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#040E22] via-[#06070B] to-[#130408] p-6 relative overflow-hidden">
      <svg
        viewBox="0 0 240 180"
        className="w-full max-w-[215px]"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="120" cy="108" r="44" stroke="#B91C1C" strokeWidth="2.2" fill="#991B1B" fillOpacity="0.14" />
        <circle cx="120" cy="108" r="34" stroke="#2563EB" strokeOpacity="0.65" strokeWidth="1.2" />
        <circle cx="120" cy="108" r="7" fill="#2563EB" />
        <ellipse cx="62" cy="64" rx="28" ry="6" stroke="#2563EB" strokeWidth="1.75" />
        <ellipse cx="178" cy="58" rx="32" ry="7" stroke="#B91C1C" strokeWidth="1.85" />
        <line x1="62" y1="64" x2="62" y2="152" stroke="#ECECF0" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="178" y1="58" x2="178" y2="152" stroke="#ECECF0" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="92" y1="36" x2="136" y2="66" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
        <line x1="148" y1="36" x2="104" y2="66" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function BandSection() {
  const { content, error } = useSiteContent();
  const [selectedMember, setSelectedMember] = useState<BandMember | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMember(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const members = content?.band.members ?? [];
  const jof = members[0];
  const others = members.slice(1);

  return (
    <section id="la-banda" className="relative bg-[#040406] text-[#ECECF0] py-24 sm:py-32">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {error && (
          <p role="alert" className="mb-6 text-sm text-[#F87171]">
            {error}
          </p>
        )}
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/10"
        >
          <div>
            <p className="font-mono text-xs sm:text-sm text-[#3B82F6] tracking-wide mb-3">
              {content?.band.eyebrow}
            </p>
            <h2
              className="font-display font-extrabold uppercase tracking-tight text-[#ECECF0] leading-[0.94] text-balance"
              style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)' }}
            >
              {content?.band.title}{' '}
              <span className="text-[#DC2626]">{content?.band.highlight}</span>.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#A1A1AA] max-w-md leading-relaxed">
            {content?.band.description}
          </p>
        </motion.div>

        {/* Asymmetric 5-Member Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured Frontman Card (Left 5 columns) */}
          {jof && <motion.button
            type="button"
            onClick={() => setSelectedMember(jof)}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 group text-left relative rounded-xl overflow-hidden bg-[#090A0F] border border-white/10 hover:border-[#B91C1C] transition-colors duration-200 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0C0D14]">
              {jof.image && !failedImages[jof.id] ? (
                <img
                  src={getSiteAssetUrl(jof.image)}
                  alt={jof.imageAlt || jof.name}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((p) => ({ ...p, [jof.id]: true }))}
                  className="w-full h-full object-cover object-top brightness-[0.88] contrast-[1.08] transition-transform duration-500 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1A0408] to-[#040E22]">
                  <Music2 className="w-12 h-12 text-[#B91C1C]/80" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/30 to-transparent"
              />
            </div>

            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs text-[#EF4444]">
                    {jof.role} · «{jof.alias}»
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#3B82F6] transition-colors shrink-0" />
                </div>
                <h3 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#ECECF0]">
                  {jof.name}
                </h3>
                <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed">{jof.bio}</p>
              </div>
              <p className="mt-6 pt-4 border-t border-white/10 font-mono text-xs text-[#3B82F6]">
                {jof.influences}
              </p>
            </div>
          </motion.button>}

          {/* Right 7 columns: 2x2 Grid for Vicente, Antonio, José Gual & Quim */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {others.map((member, index) => {
              const isBlue = member.accentColor === '#1D4ED8';
              return (
                <motion.button
                  key={member.id}
                  type="button"
                  onClick={() => setSelectedMember(member)}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`group text-left rounded-xl overflow-hidden bg-[#090A0F] border border-white/10 transition-colors duration-200 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                    isBlue
                      ? 'hover:border-[#1D4ED8] focus-visible:ring-[#2563EB]'
                      : 'hover:border-[#B91C1C] focus-visible:ring-[#DC2626]'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0C0D14]">
                    {member.visualType === 'photo' && member.image && !failedImages[member.id] ? (
                      <img
                        src={getSiteAssetUrl(member.image)}
                        alt={member.imageAlt || member.name}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((p) => ({ ...p, [member.id]: true }))}
                        className="w-full h-full object-cover object-center brightness-[0.88] contrast-[1.08] transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : member.visualType === 'guitar-svg' ? (
                      <GuitarIllustration />
                    ) : member.visualType === 'drums-svg' ? (
                      <DrumsIllustration />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1A0408] to-[#040E22]">
                        <Music2 className="h-10 w-10 text-[#3B82F6]/80" />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-transparent to-transparent opacity-85"
                    />
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs truncate ${
                            isBlue ? 'text-[#3B82F6]' : 'text-[#EF4444]'
                          }`}
                        >
                          {member.role}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#ECECF0] transition-colors shrink-0" />
                      </div>
                      <h3 className="mt-1.5 font-display text-3xl font-extrabold uppercase text-[#ECECF0]">
                        {member.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#71717A]">{member.eraNote}</p>
                      <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed line-clamp-3">
                        {member.bio}
                      </p>
                    </div>
                    <p className="mt-4 pt-3 border-t border-white/10 font-mono text-[11px] text-[#C4C4CC] truncate">
                      {member.influences}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Backstage Member Detail Modal */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedMember(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#090A0F] border border-white/15 rounded-2xl shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <span className="font-mono text-xs text-[#3B82F6]">
                  Ficha de escenario · Black Star Hits
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  aria-label="Cerrar ficha"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#A1A1AA] hover:text-[#ECECF0] hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-8">
                <figure className="relative aspect-[4/5] max-h-[60vh] w-full overflow-hidden rounded-xl border border-white/10 bg-[#0C0D14]">
                  {selectedMember.image && !failedImages[selectedMember.id] ? (
                    <img
                      src={getSiteAssetUrl(selectedMember.image)}
                      alt={selectedMember.imageAlt || selectedMember.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((current) => ({
                          ...current,
                          [selectedMember.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover object-top"
                    />
                  ) : selectedMember.visualType === 'guitar-svg' ? (
                    <GuitarIllustration />
                  ) : selectedMember.visualType === 'drums-svg' ? (
                    <DrumsIllustration />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1A0408] to-[#040E22]">
                      <Music2 className="h-12 w-12 text-[#3B82F6]/80" aria-hidden="true" />
                    </div>
                  )}
                </figure>

                <div className="space-y-6">
                  <div>
                    <p className="font-mono text-xs text-[#A1A1AA]">{selectedMember.eraNote}</p>
                    <h3
                      id="member-modal-title"
                      className="mt-1 font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#ECECF0]"
                    >
                      {selectedMember.name}
                      {selectedMember.alias ? (
                        <span className="text-[#DC2626]"> · «{selectedMember.alias}»</span>
                      ) : null}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#3B82F6]">{selectedMember.role}</p>
                  </div>

                  <p className="text-sm sm:text-base text-[#C4C4CC] leading-relaxed">
                    {selectedMember.bio}
                  </p>

                  <div className="pt-4 border-t border-white/10">
                    <p className="font-mono text-xs text-[#A1A1AA] mb-3">
                      Equipo habitual en directo
                    </p>
                    <ul className="space-y-2">
                      {selectedMember.gear.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 text-sm text-[#ECECF0]"
                        >
                          <Disc3 className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#A1A1AA]">Referencias sonoras</span>
                    <span className="font-mono text-xs text-[#3B82F6]">
                      {selectedMember.influences}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

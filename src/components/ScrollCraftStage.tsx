import { useRef, useState, useEffect } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  AnimatePresence,
} from 'motion/react';
import { Volume2, VolumeX, Play } from 'lucide-react';
import { SETLIST_CHAPTERS, type SetlistTrack } from '../data/bandData';

export function ScrollCraftStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [playingTrack, setPlayingTrack] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  // Continuous scroll-scrubbed vinyl, tonearm & deep crimson/cobalt lighting
  const vinylRotation = useTransform(scrollYProgress, [0, 1], [0, 720]);
  const tonearmAngle = useTransform(scrollYProgress, [0, 0.5, 1], [-18, -6, 4]);
  const redGlowOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.24, 0.42, 0.3]);
  const blueGlowOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.28, 0.2, 0.44]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (latest < 0.34) {
      if (activeChapterIdx !== 0) setActiveChapterIdx(0);
    } else if (latest < 0.68) {
      if (activeChapterIdx !== 1) setActiveChapterIdx(1);
    } else {
      if (activeChapterIdx !== 2) setActiveChapterIdx(2);
    }
  });

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handlePlayRiffPreview = (track: SetlistTrack) => {
    if (playingTrack === track.number) {
      setPlayingTrack(null);
      return;
    }

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      setPlayingTrack(track.number);

      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        curve[i] = ((3 + 22) * x * 20 * (Math.PI / 180)) / (Math.PI + 22 * Math.abs(x));
      }
      shaper.curve = curve;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.04);
      masterGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.35);

      shaper.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      const now = ctx.currentTime;
      track.riffFreqs.forEach((freq, idx) => {
        const start = now + idx * 0.26;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, start);
        osc2.frequency.setValueAtTime(freq * 1.498, start);

        const noteGain = ctx.createGain();
        noteGain.gain.setValueAtTime(0.001, start);
        noteGain.gain.exponentialRampToValueAtTime(0.55, start + 0.025);
        noteGain.gain.exponentialRampToValueAtTime(0.01, start + 0.45);

        osc1.connect(noteGain);
        osc2.connect(noteGain);
        noteGain.connect(shaper);

        osc1.start(start);
        osc2.start(start);
        osc1.stop(start + 0.5);
        osc2.stop(start + 0.5);
      });

      window.setTimeout(() => {
        setPlayingTrack((curr) => (curr === track.number ? null : curr));
      }, 1350);
    } catch {
      setPlayingTrack(null);
    }
  };

  const jumpToChapter = (idx: number) => {
    setActiveChapterIdx(idx);
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = stageRef.current.offsetHeight - window.innerHeight;
    if (scrollable > 0) {
      const targetProgress = idx === 0 ? 0.12 : idx === 1 ? 0.5 : 0.88;
      window.scrollTo({
        top: docTop + scrollable * targetProgress,
        behavior: 'smooth',
      });
    }
  };

  const currentChapter = SETLIST_CHAPTERS[activeChapterIdx];

  return (
    <section
      id="repertorio"
      ref={stageRef}
      className="relative bg-[#040406] text-[#ECECF0] lg:h-[270vh] border-t border-white/10"
    >
      {/* Sticky Viewport Stage on Desktop; Flowing Stack on Mobile */}
      <div className="lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] flex items-center overflow-hidden py-16 lg:py-0">
        {/* Scroll-reactive Deep Crimson & Cobalt Stage Glow */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: redGlowOpacity }}
          className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#991B1B]/25 blur-[140px]"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: blueGlowOpacity }}
          className="pointer-events-none absolute -right-24 top-1/3 w-[480px] h-[480px] rounded-full bg-[#1E3A8A]/28 blur-[140px]"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Scroll-Scrubbed Dark Crimson/Cobalt Vinyl & Tonearm */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[340px] sm:max-w-[390px] aspect-square flex items-center justify-center rounded-2xl bg-[#08090E] border border-white/15 p-6 shadow-2xl">
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Rotating Vinyl Record driven directly by scrollYProgress */}
                <motion.div
                  style={{ rotate: vinylRotation }}
                  className="w-[84%] h-[84%] rounded-full bg-[#050508] border border-white/15 shadow-2xl relative flex items-center justify-center will-change-transform"
                >
                  <svg
                    viewBox="0 0 200 200"
                    className="w-full h-full rounded-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="darkRockVinylLabel" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#991B1B" />
                        <stop offset="55%" stopColor="#4C1D95" />
                        <stop offset="100%" stopColor="#1D4ED8" />
                      </linearGradient>
                    </defs>
                    <circle cx="100" cy="100" r="96" fill="#050508" />
                    <circle cx="100" cy="100" r="88" stroke="#FFFFFF" strokeOpacity="0.07" strokeWidth="0.7" fill="none" />
                    <circle cx="100" cy="100" r="78" stroke="#1D4ED8" strokeOpacity="0.22" strokeWidth="0.7" fill="none" />
                    <circle cx="100" cy="100" r="68" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="0.7" fill="none" />
                    <circle cx="100" cy="100" r="58" stroke="#991B1B" strokeOpacity="0.24" strokeWidth="0.7" fill="none" />
                    <circle cx="100" cy="100" r="48" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="0.7" fill="none" />
                    {/* Deep Crimson & Cobalt Specular Arcs */}
                    <path
                      d="M 30 60 A 82 82 0 0 1 140 28"
                      stroke="#B91C1C"
                      strokeOpacity="0.4"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 170 140 A 82 82 0 0 1 60 172"
                      stroke="#1D4ED8"
                      strokeOpacity="0.4"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                    />
                    {/* Dark Crimson -> Cobalt Center Label */}
                    <circle cx="100" cy="100" r="34" fill="url(#darkRockVinylLabel)" />
                    <circle cx="100" cy="100" r="30" stroke="#040406" strokeOpacity="0.5" strokeWidth="0.9" fill="none" />
                    <text
                      x="100"
                      y="91"
                      textAnchor="middle"
                      fill="#ECECF0"
                      fontSize="6.5"
                      fontWeight="700"
                      letterSpacing="0.8"
                    >
                      BLACK STAR HITS
                    </text>
                    <text
                      x="100"
                      y="114"
                      textAnchor="middle"
                      fill="#ECECF0"
                      fontSize="5.4"
                      fontWeight="600"
                      opacity="0.85"
                    >
                      33 RPM · DIRECTO
                    </text>
                    <circle cx="100" cy="100" r="4.2" fill="#040406" />
                  </svg>
                </motion.div>

                {/* Scroll-Pivoting Metallic Tonearm */}
                <motion.div
                  style={{ rotate: tonearmAngle, transformOrigin: '85% 15%' }}
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none will-change-transform"
                >
                  <svg viewBox="0 0 200 200" className="w-full h-full" fill="none">
                    <circle cx="170" cy="30" r="11" fill="#0F111A" stroke="#1D4ED8" strokeOpacity="0.8" strokeWidth="1.5" />
                    <circle cx="170" cy="30" r="4" fill="#B91C1C" />
                    <path
                      d="M170 30 L150 96 L124 128"
                      stroke="#D4D4D8"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="114"
                      y="124"
                      width="14"
                      height="6"
                      rx="1.5"
                      transform="rotate(-48 121 127)"
                      fill="#2563EB"
                    />
                  </svg>
                </motion.div>
              </div>
            </div>

            {/* Chapter Step Scrub Indicators */}
            <div className="mt-5 w-full max-w-[390px] flex items-center justify-between gap-2">
              {SETLIST_CHAPTERS.map((chap, idx) => {
                const isActive = idx === activeChapterIdx;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    className={`flex-1 py-2 px-3 rounded-md text-xs font-mono transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                      isActive
                        ? 'bg-[#991B1B] text-white font-semibold neon-red-glow'
                        : 'bg-[#090A0F] text-[#A1A1AA] hover:text-[#3B82F6] border border-white/10'
                    }`}
                  >
                    {chap.index} · {chap.decade.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Active Scroll Chapter & Interactive Setlist */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="font-mono text-xs sm:text-sm text-[#3B82F6] tracking-wide mb-2">
              02. Repertorio Interactivo · Desliza para avanzar
            </p>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentChapter.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h2
                    className="font-display font-extrabold uppercase tracking-tight text-[#ECECF0] leading-[0.94] text-balance"
                    style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)' }}
                  >
                    {currentChapter.title}
                  </h2>
                  <span className="font-mono text-xs text-[#EF4444]">
                    {currentChapter.vinylLabel}
                  </span>
                </div>

                <p className="mt-3 text-sm sm:text-base text-[#A1A1AA] max-w-2xl leading-relaxed">
                  {currentChapter.description}
                </p>

                {/* Tracklist Rows */}
                <div className="mt-7 divide-y divide-white/10 border-y border-white/10">
                  {currentChapter.tracks.map((track) => {
                    const isPlaying = playingTrack === track.number;
                    return (
                      <div
                        key={track.number}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-baseline gap-4 min-w-0">
                          <span className="font-mono text-xs text-[#EF4444] font-semibold tabular-nums shrink-0">
                            {track.number}
                          </span>
                          <div className="min-w-0">
                            <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#ECECF0] truncate">
                              {track.title}
                            </h3>
                            <p className="text-xs text-[#A1A1AA] flex flex-wrap items-center gap-2">
                              <span className="text-[#3B82F6]">{track.originalArtist}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{track.year}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">{track.tuning}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{track.bpm} BPM</span>
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handlePlayRiffPreview(track)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                            isPlaying
                              ? 'bg-[#1D4ED8] text-white neon-blue-glow'
                              : 'bg-[#090A0F] text-[#ECECF0] border border-white/15 hover:border-[#B91C1C] hover:text-[#EF4444]'
                          }`}
                        >
                          {isPlaying ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5" />
                              <span>Sonando acorde</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 text-[#DC2626]" />
                              <span>Escuchar pulso</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex items-center gap-2 text-xs font-mono text-[#71717A]">
              <Volume2 className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span>
                Pulsa «Escuchar pulso» para probar la distorsión de guitarra en directo vía Web Audio.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

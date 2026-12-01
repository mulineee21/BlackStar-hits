import { useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const navLinks = [
    { href: '#la-banda', label: 'La Banda' },
    { href: '#repertorio', label: 'Repertorio' },
    { href: '#conciertos', label: 'Conciertos' },
    { href: '#galeria', label: 'Galería' },
    { href: '#merch', label: 'Merch' },
  ];

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#040406]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#inicio');
          }}
          className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#ECECF0] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
        >
          Black Star <span className="text-[#DC2626]">Hits</span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-5 text-sm font-medium text-[#A1A1AA] xl:gap-7"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.href);
              }}
              className="relative py-1 hover:text-[#ECECF0] transition-colors whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r from-[#991B1B] to-[#1D4ED8] transition-all duration-200 group-hover:w-full"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (plus mobile menu trigger on < md) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contratacion"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contratacion');
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide bg-[#991B1B] text-white rounded-md hover:bg-[#B91C1C] neon-red-glow transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040406] focus-visible:ring-[#2563EB]"
          >
            Contratación
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#ECECF0] hover:text-[#3B82F6] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Dual Dark Crimson -> Deep Cobalt Scroll-craft progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-[2.5px] w-full bg-gradient-to-r from-[#991B1B] via-[#4C1D95] to-[#1D4ED8]"
      />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-[#06070B] border-b border-white/10 px-6 py-5"
          >
            <nav className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className="py-2.5 text-base font-medium text-[#ECECF0] border-b border-white/5 hover:text-[#3B82F6] transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#contratacion"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('#contratacion');
                }}
                className="mt-2 inline-flex items-center justify-center px-5 py-3 text-sm font-semibold bg-[#991B1B] text-white rounded-md hover:bg-[#B91C1C] transition-colors"
              >
                Contratación
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

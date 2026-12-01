import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import shirtImage from '../../img/camiseta.webp';

export function MerchSection() {
  return (
    <section
      id="merch"
      className="relative overflow-hidden border-t border-white/10 bg-[#07080D] py-24 sm:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="mb-3 font-mono text-xs tracking-wide text-[#EF4444] sm:text-sm">
              Merchandising oficial
            </p>
            <h2
              className="font-display font-extrabold uppercase leading-[0.94] tracking-tight text-[#ECECF0] text-balance"
              style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)' }}
            >
              Lleva el rock <span className="text-[#2563EB]">contigo.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Camiseta negra de Black Star Hits con el logotipo de la banda. Cuesta 20 € y está
              disponible en tallas L, XL y XXL. Solo se puede comprar en nuestros conciertos.
            </p>
            <a
              href="#conciertos"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-[#991B1B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              Ver próximos conciertos
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#ECECEC] shadow-2xl shadow-black/30"
          >
            <img
              src={shirtImage}
              alt="Camiseta negra de Black Star Hits con el logotipo de la banda estampado en blanco"
              className="aspect-square w-full object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

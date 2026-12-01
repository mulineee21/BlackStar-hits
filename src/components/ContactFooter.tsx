import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Mail, ArrowUpRight, Instagram, Facebook } from 'lucide-react';

export function ContactFooter() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [eventDetails, setEventDetails] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Por favor, completa tu nombre, correo electrónico y los detalles del evento.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Introduce un correo electrónico válido para poder responderte.');
      return;
    }

    const subject = 'Solicitud de contratación - Black Star Hits';
    const body = [
      `Nombre / Sala / Ayuntamiento: ${name.trim()}`,
      `Correo electrónico: ${email.trim()}`,
      `Ciudad y fecha estimada: ${eventDetails.trim() || 'No especificada'}`,
      '',
      'Detalles del concierto:',
      message.trim(),
    ].join('\n');

    const mailtoUrl = [
      'mailto:molina1967@hotmail.com',
      `?subject=${encodeURIComponent(subject)}`,
      `&body=${encodeURIComponent(body)}`,
    ].join('');
    window.location.href = mailtoUrl;
  };

  return (
    <footer
      id="contratacion"
      className="relative bg-[#040406] text-[#ECECF0] border-t border-white/10 pt-24 pb-12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-20 border-b border-white/10">
          {/* Left Column: Booking Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between"
          >
            <div>
              <p className="font-mono text-xs sm:text-sm text-[#EF4444] tracking-wide mb-3">
                05. Contratación y Management
              </p>
              <h2
                className="font-display font-extrabold uppercase tracking-tight text-[#ECECF0] leading-[0.94] text-balance"
                style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4rem)' }}
              >
                Lleva el directo de <span className="text-[#2563EB]">Black Star Hits</span> a tu sala.
              </h2>
              <p className="mt-5 text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
                Disponibles para salas de conciertos, fiestas mayores, festivales de rock y eventos
                privados en toda Cataluña y España. Formato completo de 90 a 120 minutos con equipo
                propio o rider técnico adaptable.
              </p>
            </div>

            <div className="mt-10 space-y-4">
              <div className="flex items-center gap-3 text-sm text-[#C4C4CC]">
                <Mail className="w-4 h-4 text-[#3B82F6] shrink-0" />
                <span>molina1967@hotmail.com</span>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-6 text-xs font-mono text-[#A1A1AA]">
                <a
                  href="https://www.instagram.com/blackstarhits/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#EF4444] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Instagram Oficial</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://www.facebook.com/blackstarhitsoficial/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#3B82F6] transition-colors"
                >
                  <Facebook className="w-3.5 h-3.5" />
                  <span>Facebook Oficial</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl bg-[#090A0F] border border-white/15 p-6 sm:p-9">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-mono text-[#A1A1AA] mb-2"
                    >
                      Nombre / Sala / Ayuntamiento
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Sala Rocksound o Comisión Fiestas"
                      className="w-full px-4 py-3 text-sm bg-[#040406] text-[#ECECF0] placeholder:text-[#52525B] border border-white/15 rounded-md focus:outline-none focus:border-[#2563EB] transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-xs font-mono text-[#A1A1AA] mb-2"
                    >
                      Correo electrónico
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contacto@sala.com"
                      className="w-full px-4 py-3 text-sm bg-[#040406] text-[#ECECF0] placeholder:text-[#52525B] border border-white/15 rounded-md focus:outline-none focus:border-[#2563EB] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-event"
                    className="block text-xs font-mono text-[#A1A1AA] mb-2"
                  >
                    Ciudad y fecha estimada
                  </label>
                  <input
                    id="booking-event"
                    type="text"
                    value={eventDetails}
                    onChange={(e) => setEventDetails(e.target.value)}
                    placeholder="Ej. Sabadell · Octubre 2026"
                    className="w-full px-4 py-3 text-sm bg-[#040406] text-[#ECECF0] placeholder:text-[#52525B] border border-white/15 rounded-md focus:outline-none focus:border-[#2563EB] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-message"
                    className="block text-xs font-mono text-[#A1A1AA] mb-2"
                  >
                    Detalles del concierto
                  </label>
                  <textarea
                    id="booking-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Cuéntanos sobre el recinto, equipo de sonido disponible o duración deseada..."
                    className="w-full px-4 py-3 text-sm bg-[#040406] text-[#ECECF0] placeholder:text-[#52525B] border border-white/15 rounded-md focus:outline-none focus:border-[#2563EB] transition-colors resize-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-[#EF4444]">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="text-xs text-[#71717A]">
                    Se abrirá tu aplicación de correo; recuerda pulsar Enviar.
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center px-6 py-3 text-xs font-semibold bg-[#991B1B] text-white rounded-md hover:bg-[#B91C1C] neon-red-glow transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    Abrir correo para enviar
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>

        {/* Quiet Editorial Footer */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#71717A]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-lg font-extrabold uppercase text-[#ECECF0]">
              Black Star <span className="text-[#DC2626]">Hits</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>© 2026 · Cataluña, España</span>
          </div>
          <p>Web oficial diseñada por Joel Molina Navarro</p>
        </div>
      </div>
    </footer>
  );
}

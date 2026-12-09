import {useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ChevronDown, MessageCircle, Phone, Shield, User} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import {WHATSAPP_NUMBER_DISPLAY, buildSupportWhatsappUrl} from '../i18n/translations';
import type {SupportConfig} from '../types/portal';
import {VipCrownLogo} from './VipCrownLogo';

interface FaqAndContactProps {
  t: TranslationDictionary;
  supportConfig?: SupportConfig;
  onOpenTerms: () => void;
  onOpenHelp: () => void;
  onOpenAdmin: () => void;
}

export function FaqAndContact({
  t,
  supportConfig,
  onOpenTerms,
  onOpenHelp,
  onOpenAdmin,
}: FaqAndContactProps) {
  const prefersReduced = useReducedMotion();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const managerName = supportConfig?.managerName || 'Mr Adolph';
  const whatsappNumber = supportConfig?.whatsappNumber || WHATSAPP_NUMBER_DISPLAY;
  const whatsappUrl = buildSupportWhatsappUrl(supportConfig, t.contact.whatsappPrefill);

  return (
    <>
      {/* FAQ Section */}
      <section
        id="faq"
        className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/8"
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-wider text-[#D6AD55] uppercase">
              {t.faq.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F8F7F2]">
              {t.faq.title}
            </h2>
            <p className="mt-3 text-base text-[#F8F7F2]/75">{t.faq.subtitle}</p>
          </div>

          <div className="mt-10 space-y-3">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="vip-surface rounded-2xl overflow-hidden transition-colors hover:border-[#1677FF]/35"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-semibold text-[#F8F7F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD76A] min-h-[56px]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#D6AD55] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReduced ? false : {opacity: 0, height: 0}}
                        animate={{opacity: 1, height: 'auto'}}
                        exit={prefersReduced ? undefined : {opacity: 0, height: 0}}
                        transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 text-sm leading-relaxed text-[#F8F7F2]/75 border-t border-white/6">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className="relative py-20 px-4 sm:px-6 lg:px-8 border-t border-white/8 bg-[#040C20]/60"
      >
        <div className="mx-auto max-w-5xl">
          <div className="vip-glass rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-[#D6AD55] uppercase">
                {t.contact.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F8F7F2]">
                {t.contact.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#F8F7F2]/75">
                {t.contact.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-[#F8F7F2]/90">
                <span className="inline-flex items-center gap-2">
                  <User className="w-4 h-4 text-[#FFD76A]" aria-hidden="true" />
                  <span>
                    {t.contact.managerLabel} : <strong>{managerName}</strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 font-mono-tabular">
                  <Phone className="w-4 h-4 text-[#00D99A]" aria-hidden="true" />
                  <span>{whatsappNumber}</span>
                </span>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3.5 px-6 py-4 rounded-2xl bg-[#00D99A]/15 hover:bg-[#00D99A]/25 border border-[#00D99A]/45 shadow-[0_0_32px_-8px_rgba(0,217,154,0.4)] transition-all shrink-0"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00D99A] text-[#020817]">
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="text-left">
                <div className="text-[11px] font-semibold tracking-wider text-[#00D99A] uppercase">
                  {t.contact.whatsappButtonTop}
                </div>
                <div className="font-display text-sm font-bold text-[#F8F7F2]">
                  {t.contact.whatsappButtonBottom}
                </div>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#020817] py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <VipCrownLogo />
              <p className="mt-2 text-xs font-medium tracking-wider text-[#D6AD55]">
                YOUR CAMPUS, YOUR CONNECTION.
              </p>
            </div>

            <nav
              aria-label="Navigation pied de page"
              className="flex flex-wrap items-center gap-6 text-sm text-[#F8F7F2]/75"
            >
              <a href="#accueil" className="hover:text-[#FFD76A] transition-colors">
                {t.nav.home}
              </a>
              <a href="#services" className="hover:text-[#FFD76A] transition-colors">
                {t.nav.services}
              </a>
              <a href="#faq" className="hover:text-[#FFD76A] transition-colors">
                {t.nav.faq}
              </a>
              <a href="#contact" className="hover:text-[#FFD76A] transition-colors">
                {t.nav.contact}
              </a>
            </nav>

            <div className="text-sm text-[#F8F7F2]/80">
              <p className="font-semibold text-[#F8F7F2]">{managerName}</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tabular text-xs text-[#00D99A] hover:underline"
              >
                WhatsApp : {whatsappNumber}
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-white/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F8F7F2]/55">
            <p>{t.footer.rights}</p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenTerms}
                className="hover:text-[#FFD76A] transition-colors"
              >
                {t.footer.terms}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenHelp}
                className="hover:text-[#FFD76A] transition-colors"
              >
                {t.footer.help}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1 hover:text-[#FFD76A] transition-colors"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.footer.admin}</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Assistance Button */}
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        initial={prefersReduced ? false : {opacity: 0, y: 16}}
        animate={
          prefersReduced
            ? {opacity: 1, y: 0}
            : {opacity: 1, y: [0, -4, 0], transition: {duration: 3.6, repeat: Infinity, ease: 'easeInOut'}}
        }
        whileHover={prefersReduced ? undefined : {scale: 1.03}}
        aria-label={`${t.contact.whatsappButtonBottom} (${whatsappNumber})`}
        title={`${managerName} · ${whatsappNumber}`}
        className="group fixed bottom-4 right-4 z-30 flex items-center gap-2.5 rounded-2xl bg-[#071D49]/92 backdrop-blur-xl border border-[#00D99A]/50 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-[0_12px_36px_-8px_rgba(0,217,154,0.45)] hover:border-[#00D99A] transition-colors"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00D99A] text-[#020817] shrink-0">
          {/* Official WhatsApp glyph */}
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
            <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5-4.375-5.156-4.578-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.781 1.281 1.672 2.078 1.156 1.031 2.125 1.344 2.422 1.5.297.156.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.672-.156.266.094 1.719.813 2.016.953.297.156.484.219.563.344.078.125.078.734-.172 1.438z" />
          </svg>
        </span>
        <div className="hidden sm:block text-left">
          <div className="text-[10px] font-semibold tracking-wider text-[#00D99A] uppercase leading-tight">
            {t.contact.whatsappButtonTop}
          </div>
          <div className="font-display text-xs font-bold text-[#F8F7F2] leading-tight">
            {t.contact.whatsappButtonBottom}
          </div>
        </div>
        <span className="sm:hidden text-xs font-bold text-[#F8F7F2]">WhatsApp</span>
      </motion.a>
    </>
  );
}

import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Menu, Wifi, WifiOff, X} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import type {LanguageCode, PortalConfigResponse} from '../types/portal';
import {VipCrownLogo} from './VipCrownLogo';

interface PortalHeaderProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  config: PortalConfigResponse | null;
}

export function PortalHeader({lang, onChangeLang, t, config}: PortalHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    {href: '#accueil', label: t.nav.home},
    {href: '#apropos', label: t.nav.about},
    {href: '#services', label: t.nav.services},
    {href: '#faq', label: t.nav.faq},
    {href: '#contact', label: t.nav.contact},
  ];

  const isGatewayReady = Boolean(config?.gateway.supportsExternalCaptivePortal);
  const isNativeAx53 = config?.gateway.mode === 'native_tp_link';
  const statusLabel = !config
    ? t.nav.wifiChecking
    : isGatewayReady
      ? t.nav.wifiAvailable
      : isNativeAx53
        ? 'AX53 · Mode Natif'
        : t.nav.wifiGatewayPending;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#020817]/88 backdrop-blur-xl border-b border-white/10 py-2.5 shadow-lg shadow-black/40'
          : 'bg-[#020817]/40 backdrop-blur-md border-b border-white/5 py-3.5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#accueil"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD76A] rounded-lg"
          aria-label="VIP CITY"
        >
          <VipCrownLogo compact={scrolled} />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#F8F7F2]/80"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#FFD76A] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:scale-x-0 after:bg-[#FFD76A] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Availability status + Language Selector + Mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-[#F8F7F2]/80 whitespace-nowrap shrink-0"
            title={config?.gateway.label}
          >
            {isGatewayReady ? (
              <Wifi className="w-3.5 h-3.5 text-[#00D99A]" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-[#D6AD55]" aria-hidden="true" />
            )}
            <span>{statusLabel}</span>
          </div>

          <div
            role="group"
            aria-label="Sélecteur de langue"
            className="flex items-center p-0.5 rounded-lg bg-white/6 border border-white/10"
          >
            {(['fr', 'en', 'mg'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`px-2 py-1 text-xs font-semibold uppercase rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[30px] ${
                  lang === code
                    ? 'bg-[#D6AD55] text-[#020817]'
                    : 'text-[#F8F7F2]/75 hover:text-[#F8F7F2]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/6 border border-white/10 text-[#F8F7F2] hover:bg-white/12 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{opacity: 0, y: -8}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.18}}
            className="lg:hidden border-t border-white/10 bg-[#020817]/95 backdrop-blur-xl px-4 py-3"
          >
            <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#F8F7F2]/90 hover:bg-white/8 hover:text-[#FFD76A] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-2 px-3 text-xs text-[#F8F7F2]/70">
              {isGatewayReady ? (
                <Wifi className="w-3.5 h-3.5 text-[#00D99A]" aria-hidden="true" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-[#D6AD55]" aria-hidden="true" />
              )}
              <span>{statusLabel}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

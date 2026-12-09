import {useCallback, useEffect, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {Check, Lock, Wifi} from 'lucide-react';
import {AdminConsoleModal} from './components/AdminConsoleModal';
import {FaqAndContact} from './components/FaqAndContact';
import {HeroResidenceScene} from './components/HeroResidenceScene';
import {PortalHeader} from './components/PortalHeader';
import {HelpAndNetworkModal, TermsModal} from './components/PortalModals';
import {ServicesAndStats} from './components/ServicesAndStats';
import {VipRobotMascot} from './components/VipRobotMascot';
import {WifiAuthCard} from './components/WifiAuthCard';
import {TRANSLATIONS} from './i18n/translations';
import type {
  ActiveClientSession,
  GatewayTelemetrySnapshot,
  LanguageCode,
  PortalConfigResponse,
} from './types/portal';

export default function App() {
  const prefersReduced = useReducedMotion();
  const [lang, setLang] = useState<LanguageCode>('fr');
  const t = TRANSLATIONS[lang];

  const [config, setConfig] = useState<PortalConfigResponse | null>(null);
  const [telemetry, setTelemetry] = useState<GatewayTelemetrySnapshot | null>(null);
  const [telemetryLoading, setTelemetryLoading] = useState(true);

  const [clientToken, setClientToken] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveClientSession | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [termsOpen, setTermsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/portal/config');
      if (res.ok) {
        const data = (await res.json()) as PortalConfigResponse;
        setConfig(data);
      }
    } catch {
      // Keep UI resilient if transient fetch error occurs
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch('/api/portal/stats');
      if (res.ok) {
        const data = (await res.json()) as GatewayTelemetrySnapshot;
        setTelemetry(data);
      }
    } finally {
      setTelemetryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfig();
    loadStats();
    const interval = setInterval(() => {
      loadStats();
    }, 20000);
    return () => clearInterval(interval);
  }, [loadConfig, loadStats]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const handleAuthenticated = useCallback(
    (token: string, session: ActiveClientSession) => {
      setClientToken(token);
      setActiveSession(session);
      loadStats();
    },
    [loadStats],
  );

  const handleDisconnected = useCallback(() => {
    setClientToken(null);
    setActiveSession(null);
    loadStats();
  }, [loadStats]);

  return (
    <div className="min-h-screen bg-[#020817] text-[#F8F7F2] flex flex-col">
      <PortalHeader lang={lang} onChangeLang={setLang} t={t} config={config} />

      <main className="flex-1">
        {/* Fullscreen Immersive Hero & Captive Portal */}
        <section
          id="accueil"
          className="relative min-h-screen flex items-center pt-24 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
        >
          <HeroResidenceScene />

          <div className="relative z-10 mx-auto w-full max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Mobile Priority: Auth Card first on small screens, right column on desktop */}
              <div className="order-1 lg:order-2 lg:col-span-5">
                <WifiAuthCard
                  t={t}
                  config={config}
                  activeSession={activeSession}
                  clientToken={clientToken}
                  onAuthenticated={handleAuthenticated}
                  onDisconnected={handleDisconnected}
                  onOpenTerms={() => setTermsOpen(true)}
                  onOpenHelp={() => setHelpOpen(true)}
                  onOpenAdmin={() => setAdminOpen(true)}
                />
              </div>

              {/* Hero Editorial Presentation + Mascot */}
              <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col items-start">
                <motion.p
                  initial={prefersReduced ? false : {opacity: 0, y: 12}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.35}}
                  className="text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#FFD76A] uppercase"
                >
                  {t.hero.welcomeOverline}
                </motion.p>

                <motion.h1
                  initial={prefersReduced ? false : {opacity: 0, y: 18}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1]}}
                  className="mt-2 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight vip-gold-text text-balance leading-[1.02]"
                >
                  VIP CITY
                </motion.h1>

                <motion.div
                  initial={prefersReduced ? false : {opacity: 0, y: 14}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.45, delay: 0.12}}
                  className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#F8F7F2]/75"
                >
                  <span>{t.hero.residenceSubtitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#FFD76A] font-semibold">{t.hero.sloganMain}</span>
                </motion.div>

                <motion.p
                  initial={prefersReduced ? false : {opacity: 0, y: 14}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.45, delay: 0.18}}
                  className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-[#F8F7F2]/85"
                >
                  {t.hero.description}
                </motion.p>

                {/* Three Core Benefits */}
                <motion.ul
                  initial={prefersReduced ? false : {opacity: 0, y: 14}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.45, delay: 0.24}}
                  className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-[#F8F7F2]"
                >
                  <li className="inline-flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-[#FFD76A]" aria-hidden="true" />
                    <span>{t.hero.benefits[0]}</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#1677FF]" aria-hidden="true" />
                    <span>{t.hero.benefits[1]}</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#00D99A]" aria-hidden="true" />
                    <span>{t.hero.benefits[2]}</span>
                  </li>
                </motion.ul>

                <p className="mt-5 font-display text-sm italic tracking-wide text-[#D6AD55]">
                  {t.hero.sloganSecondary}
                </p>

                {/* Interactive 3D Robot Mascot */}
                <div className="mt-8">
                  <VipRobotMascot
                    t={t}
                    onOpenHelp={() => setHelpOpen(true)}
                    supportConfig={config?.supportConfig}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <ServicesAndStats
          t={t}
          telemetry={telemetry}
          telemetryLoading={telemetryLoading}
        />

        <FaqAndContact
          t={t}
          supportConfig={config?.supportConfig}
          onOpenTerms={() => setTermsOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      <TermsModal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        t={t}
        termsText={config?.termsText}
      />
      <HelpAndNetworkModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        t={t}
        initialRevision={config?.ax3000HardwareRevision ?? 'AX53'}
        supportConfig={config?.supportConfig}
      />
      <AdminConsoleModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        config={config}
        adminToken={adminToken}
        onAdminTokenChange={setAdminToken}
        onConfigUpdated={() => {
          loadConfig();
          loadStats();
        }}
      />
    </div>
  );
}

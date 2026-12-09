import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  MessageCircle,
  Router,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import {WHATSAPP_NUMBER_DISPLAY, buildSupportWhatsappUrl} from '../i18n/translations';
import type {
  Ax3000CompatibilityReport,
  Ax3000Revision,
  SupportConfig,
} from '../types/portal';

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDictionary;
  termsText?: string;
}

export function TermsModal({open, onClose, t, termsText}: TermsModalProps) {
  const paragraphs = (termsText || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.footer.terms}
        >
          <motion.div
            initial={{opacity: 0, y: 16, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.98}}
            className="vip-glass-blue w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#FFD76A]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#F8F7F2]">
                  {t.footer.terms} — VIP CITY
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.robot.close}
                className="p-2 rounded-xl text-[#F8F7F2]/70 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#F8F7F2]/85">
              {paragraphs.length > 0 ? (
                paragraphs.map((para, idx) => <p key={idx}>{para}</p>)
              ) : (
                <p>
                  L’accès Wi-Fi VIP_CITY (2,4 GHz et 5 GHz) est réservé aux résidents autorisés de
                  la cité universitaire pour leurs études et communications.
                </p>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="vip-gold-gradient px-5 py-2.5 rounded-xl font-display text-sm font-bold text-[#020817]"
              >
                {t.robot.close}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface HelpAndNetworkModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDictionary;
  initialRevision?: Ax3000Revision;
  supportConfig?: SupportConfig;
}

export function HelpAndNetworkModal({
  open,
  onClose,
  t,
  initialRevision = 'AX53',
  supportConfig,
}: HelpAndNetworkModalProps) {
  const [tab, setTab] = useState<'student' | 'ax3000'>('student');
  const [revision, setRevision] = useState<Ax3000Revision>(initialRevision);
  const [report, setReport] = useState<Ax3000CompatibilityReport | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [copiedRedirect, setCopiedRedirect] = useState(false);

  useEffect(() => {
    if (!open || tab !== 'ax3000') return;
    let cancelled = false;
    setLoadingReport(true);
    fetch(`/api/portal/network-analysis?revision=${encodeURIComponent(revision)}`)
      .then((r) => r.json())
      .then((data: Ax3000CompatibilityReport) => {
        if (!cancelled) setReport(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingReport(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, tab, revision]);

  const managerName = supportConfig?.managerName || 'Mr Adolph';
  const whatsappNumber = supportConfig?.whatsappNumber || WHATSAPP_NUMBER_DISPLAY;
  const whatsappUrl = buildSupportWhatsappUrl(supportConfig, t.contact.whatsappPrefill);

  const recommendedRedirectUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/?ax53=redirected` : '';

  const copyRedirectUrl = async () => {
    if (!recommendedRedirectUrl || !navigator.clipboard) return;
    await navigator.clipboard.writeText(recommendedRedirectUrl);
    setCopiedRedirect(true);
    setTimeout(() => setCopiedRedirect(false), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.footer.help}
        >
          <motion.div
            initial={{opacity: 0, y: 16, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.98}}
            className="vip-glass-blue w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Router className="w-5 h-5 text-[#1677FF]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#F8F7F2]">
                  {t.footer.help}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.robot.close}
                className="p-2 rounded-xl text-[#F8F7F2]/70 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#020817]/80 border border-white/10">
              <button
                type="button"
                onClick={() => setTab('student')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                  tab === 'student'
                    ? 'bg-[#1677FF] text-white'
                    : 'text-[#F8F7F2]/70 hover:text-[#F8F7F2]'
                }`}
              >
                <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Guide Étudiant</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('ax3000')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                  tab === 'ax3000'
                    ? 'bg-[#1677FF] text-white'
                    : 'text-[#F8F7F2]/70 hover:text-[#F8F7F2]'
                }`}
              >
                <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Intégration Archer AX53</span>
              </button>
            </div>

            {tab === 'student' ? (
              <div className="mt-6 space-y-4 text-sm text-[#F8F7F2]/85">
                <div className="vip-surface rounded-2xl p-4 space-y-2">
                  <h3 className="font-display font-semibold text-[#FFD76A]">
                    1. Rejoindre le réseau VIP_CITY (2,4 GHz et 5 GHz)
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#F8F7F2]/75">
                    Dans les paramètres Wi-Fi de votre téléphone Android ou ordinateur, sélectionnez
                    le réseau invité <strong>VIP_CITY</strong>. Lorsque la fenêtre « Se connecter au
                    réseau » s’ouvre, saisissez le mot de passe du portail du routeur, puis vous
                    serez automatiquement redirigé vers cette page d’accueil VIP CITY.
                  </p>
                </div>

                <div className="vip-surface rounded-2xl p-4 space-y-2">
                  <h3 className="font-display font-semibold text-[#FFD76A]">
                    2. Si la page de connexion du routeur ne s’ouvre pas
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#F8F7F2]/75">
                    Désactivez temporairement vos données mobiles (4G/5G), puis ouvrez Chrome et
                    tapez une adresse simple comme <span className="font-mono-tabular text-[#60A5FA]">http://neverssl.com</span> ou{' '}
                    <span className="font-mono-tabular text-[#60A5FA]">http://192.168.0.1</span>.
                  </p>
                </div>

                <div className="vip-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display font-semibold text-[#00D99A]">
                      Assistance directe — {managerName}
                    </h3>
                    <p className="text-xs text-[#F8F7F2]/75 mt-1">
                      WhatsApp officiel : {whatsappNumber}
                    </p>
                  </div>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00D99A] text-[#020817] font-display text-xs font-bold shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Contacter sur WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-5 text-sm text-[#F8F7F2]/85">
                <div>
                  <label className="block text-xs font-semibold text-[#D6AD55] mb-2">
                    Modèle / Révision TP-Link :
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(['AX53', 'V1', 'V2', 'V2.6', 'PRO'] as const).map((rev) => (
                      <button
                        key={rev}
                        type="button"
                        onClick={() => setRevision(rev)}
                        className={`py-2 px-3 rounded-xl text-xs font-mono-tabular font-semibold border transition-colors ${
                          revision === rev
                            ? 'bg-[#D6AD55] text-[#020817] border-[#FFD76A]'
                            : 'bg-[#020817]/70 text-[#F8F7F2]/80 border-white/15 hover:border-white/35'
                        }`}
                      >
                        {rev === 'AX53' ? 'Archer AX53' : `AX3000 ${rev}`}
                      </button>
                    ))}
                  </div>
                </div>

                {loadingReport && (
                  <p className="text-xs text-[#F8F7F2]/60">Chargement de l’analyse...</p>
                )}

                {report && !loadingReport && (
                  <div className="space-y-4">
                    <div className="rounded-2xl p-4 border bg-[#1677FF]/10 border-[#1677FF]/35">
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          className="w-5 h-5 text-[#00D99A] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>
                          <h3 className="font-display font-bold text-[#F8F7F2]">
                            {report.modelName}
                          </h3>
                          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#F8F7F2]/85">
                            {report.summary}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="vip-surface rounded-xl p-3.5">
                        <span className="text-[#F8F7F2]/60">Portail interne (Simple Password)</span>
                        <p className="mt-1 font-semibold text-[#00D99A]">
                          {report.nativeRouterPortalSupported ? 'Oui (Natif 192.168.0.1)' : 'Selon firmware'}
                        </p>
                      </div>
                      <div className="vip-surface rounded-xl p-3.5">
                        <span className="text-[#F8F7F2]/60">Redirect URL post-login</span>
                        <p className="mt-1 font-semibold text-[#00D99A]">
                          {report.postAuthRedirectUrlSupported ? 'Oui (Redirect Enabled)' : 'Non'}
                        </p>
                      </div>
                      <div className="vip-surface rounded-xl p-3.5">
                        <span className="text-[#F8F7F2]/60">API externe d’autorisation</span>
                        <p className="mt-1 font-semibold text-[#FFD76A]">
                          {report.externalPortalApiSupported ? 'Oui' : 'Absente du firmware'}
                        </p>
                      </div>
                    </div>

                    <div className="vip-surface rounded-2xl p-4 space-y-2.5 text-xs leading-relaxed">
                      <p className="font-semibold text-[#FFD76A]">
                        Configuration exacte sur 192.168.0.1 (Guest Network) :
                      </p>
                      <p className="text-[#F8F7F2]/85">{report.routerSetupSummary}</p>

                      {recommendedRedirectUrl && (
                        <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-[#020817]/80 border border-white/10 p-3">
                          <div className="min-w-0">
                            <span className="block text-[11px] text-[#F8F7F2]/60">
                              Valeur recommandée pour le champ Redirect URL :
                            </span>
                            <span className="font-mono-tabular text-[#60A5FA] break-all">
                              {recommendedRedirectUrl}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={copyRedirectUrl}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-[#F8F7F2] shrink-0"
                          >
                            {copiedRedirect ? <Check className="w-3.5 h-3.5 text-[#00D99A]" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedRedirect ? 'Copié' : 'Copier'}</span>
                          </button>
                        </div>
                      )}

                      <div className="pt-2 border-t border-white/10 flex items-start gap-2 text-[#F8F7F2]/70">
                        <AlertTriangle className="w-4 h-4 text-[#D6AD55] shrink-0 mt-0.5" />
                        <span>{report.compatibilityAlternative}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

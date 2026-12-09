import {useEffect, useMemo, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  KeyRound,
  Loader2,
  Lock,
  LockOpen,
  LogOut,
  MessageCircle,
  Router,
  ShieldAlert,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import {buildSupportWhatsappUrl, WHATSAPP_NUMBER_DISPLAY} from '../i18n/translations';
import type {
  ActiveClientSession,
  AuthMethod,
  Ax3000CompatibilityReport,
  PortalConfigResponse,
} from '../types/portal';
import {VipCrownLogo} from './VipCrownLogo';

interface WifiAuthCardProps {
  t: TranslationDictionary;
  config: PortalConfigResponse | null;
  activeSession: ActiveClientSession | null;
  clientToken: string | null;
  onAuthenticated: (token: string, session: ActiveClientSession) => void;
  onDisconnected: () => void;
  onOpenTerms: () => void;
  onOpenHelp: () => void;
  onOpenAdmin: () => void;
}

interface CaptiveParams {
  clientMac: string | null;
  ssid: string | null;
  redirectUrl: string | null;
  gatewayToken: string | null;
  ax53Redirected: boolean;
}

function readCaptiveParams(): CaptiveParams {
  if (typeof window === 'undefined') {
    return {
      clientMac: null,
      ssid: null,
      redirectUrl: null,
      gatewayToken: null,
      ax53Redirected: false,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawRedirect = params.get('redirectUrl') || params.get('url') || null;
  let safeRedirect: string | null = null;
  if (rawRedirect) {
    try {
      const parsed = new URL(rawRedirect);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        safeRedirect = parsed.toString();
      }
    } catch {
      safeRedirect = null;
    }
  }
  const ax53Flag =
    params.get('ax53') === 'redirected' ||
    params.get('portal') === 'post_login' ||
    params.get('source') === 'ax53';

  return {
    clientMac: params.get('clientMac') || params.get('mac') || null,
    ssid: params.get('ssidName') || params.get('ssid') || null,
    redirectUrl: safeRedirect,
    gatewayToken: params.get('gatewayToken') || params.get('token') || null,
    ax53Redirected: ax53Flag,
  };
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function WifiAuthCard({
  t,
  config,
  activeSession,
  clientToken,
  onAuthenticated,
  onDisconnected,
  onOpenTerms,
  onOpenHelp,
  onOpenAdmin,
}: WifiAuthCardProps) {
  const prefersReduced = useReducedMotion();
  const captiveParams = useMemo(() => readCaptiveParams(), []);

  const [authMethod, setAuthMethod] = useState<AuthMethod>('password');
  const [password, setPassword] = useState('');
  const [residentId, setResidentId] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isFieldFocused, setIsFieldFocused] = useState(false);
  const [showNetworkInfo, setShowNetworkInfo] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [unreachableError, setUnreachableError] = useState<string | null>(null);
  const [expiredNotice, setExpiredNotice] = useState(false);

  // State 6: External mechanism incompatible / Native AX53 portal required
  const [unverifiedGatewayState, setUnverifiedGatewayState] = useState<{
    statusCode: string;
    message: string;
    report?: Ax3000CompatibilityReport;
  } | null>(null);

  // State 7 (Mode A real arrival via Archer AX53 Redirect URL)
  const [ax53PostLoginConfirmed, setAx53PostLoginConfirmed] = useState(
    captiveParams.ax53Redirected,
  );
  const [healthChecking, setHealthChecking] = useState(false);
  const [healthResult, setHealthResult] = useState<'ok' | 'error' | null>(null);

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!captiveParams.ax53Redirected) return;
    fetch('/api/portal/redirect-arrival', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({marker: 'ax53_redirect'}),
    }).catch(() => {
      // Non-blocking audit notification
    });
  }, [captiveParams.ax53Redirected]);

  useEffect(() => {
    if (!activeSession) return;
    const timer = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= activeSession.expiresAt) {
        setExpiredNotice(true);
        onDisconnected();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSession, onDisconnected]);

  const policy = config?.policy;
  const availableModes: AuthMethod[] = [];
  if (!policy || policy.enablePasswordMode) availableModes.push('password');
  if (policy?.enableCredentialsMode) availableModes.push('credentials');

  useEffect(() => {
    if (availableModes.length > 0 && !availableModes.includes(authMethod)) {
      setAuthMethod(availableModes[0]);
    }
  }, [authMethod, availableModes.join(',')]);

  const supportManager = config?.supportConfig.managerName || 'Mr Adolph';
  const supportPhone = config?.supportConfig.whatsappNumber || WHATSAPP_NUMBER_DISPLAY;
  const supportWhatsappUrl = buildSupportWhatsappUrl(
    config?.supportConfig,
    t.contact.whatsappPrefill,
  );

  const handleCheckConnectivity = async () => {
    setHealthChecking(true);
    setHealthResult(null);
    try {
      const res = await fetch('/api/portal/health');
      setHealthResult(res.ok ? 'ok' : 'error');
    } catch {
      setHealthResult('error');
    } finally {
      setHealthChecking(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setUnreachableError(null);
    setExpiredNotice(false);
    setUnverifiedGatewayState(null);

    if (authMethod === 'password' && !password.trim()) {
      setErrorMessage(t.card.passwordPlaceholder);
      return;
    }

    if (authMethod === 'credentials' && (!residentId.trim() || !accessCode.trim())) {
      setErrorMessage('Veuillez saisir votre identifiant résident et votre code d’accès.');
      return;
    }

    if (!termsAccepted) {
      setErrorMessage(t.card.termsError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/portal/authenticate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          method: authMethod,
          password: authMethod === 'password' ? password : '',
          residentId: authMethod === 'credentials' ? residentId : '',
          accessCode: authMethod === 'credentials' ? accessCode : '',
          termsAccepted,
          captiveContext: {
            clientMac: captiveParams.clientMac,
            ssid: captiveParams.ssid,
            redirectUrl: captiveParams.redirectUrl,
            gatewayToken: captiveParams.gatewayToken,
          },
        }),
      });

      const data = await res.json();
      if (res.status === 502) {
        setUnreachableError(
          data.message || data.error || 'Routeur ou passerelle réseau inaccessible.',
        );
        return;
      }

      if (!res.ok) {
        setErrorMessage(data.error || 'Authentification refusée.');
        return;
      }

      if (data.authenticated && data.gatewayVerified && data.token && data.session) {
        setPassword('');
        setAccessCode('');
        onAuthenticated(data.token, data.session);
      } else if (data.authenticated && !data.gatewayVerified) {
        setUnverifiedGatewayState({
          statusCode: data.gatewayStatusCode || 'NATIVE_ROUTER_PORTAL_REQUIRED',
          message: data.message,
          report: data.compatibilityReport,
        });
      }
    } catch {
      setUnreachableError(
        'Impossible de joindre le serveur VIP CITY ou le routeur. Vérifiez votre connexion Wi-Fi VIP_CITY.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!clientToken) return;
    setDisconnecting(true);
    try {
      await fetch('/api/portal/disconnect', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${clientToken}`,
        },
      });
      onDisconnected();
    } finally {
      setDisconnecting(false);
    }
  };

  // UX State 7A: Genuine confirmation from Archer AX53 post-auth Redirect URL
  if (ax53PostLoginConfirmed && !activeSession) {
    return (
      <motion.div
        initial={prefersReduced ? false : {opacity: 0, scale: 0.97}}
        animate={{opacity: 1, scale: 1}}
        transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
        className="vip-glass-blue rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00D99A]/15 border border-[#00D99A]/40 text-[#00D99A] shadow-[0_0_28px_rgba(0,217,154,0.28)]">
            <LockOpen className="w-8 h-8" aria-hidden="true" />
          </div>

          <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#FFD76A]">
            {t.card.successTitle}
          </h2>
          <p className="mt-2 text-sm font-medium text-[#F8F7F2]">
            Redirection reçue depuis le portail TP-Link Archer AX53 ({config?.networkConfig.ssid || 'VIP_CITY'}).
          </p>
          <p className="mt-1 text-xs text-[#00D99A] font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Session routeur active · Timeout : {config?.networkConfig.authTimeoutLabel || 'Always'}</span>
          </p>

          <div className="mt-5 w-full rounded-2xl bg-[#020817]/75 border border-white/10 p-4 text-left space-y-2 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#F8F7F2]/60">Réseau Wi-Fi</span>
              <span className="font-mono-tabular font-semibold text-[#F8F7F2]">
                {config?.networkConfig.ssid || 'VIP_CITY'} ({config?.networkConfig.bands || '2,4 GHz et 5 GHz'})
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#F8F7F2]/60">Routeur</span>
              <span className="text-[#F8F7F2]">{config?.networkConfig.routerModel || 'TP-Link Archer AX53'}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#F8F7F2]/60">Déconnexion</span>
              <span className="text-[#F8F7F2]/80">Depuis les réglages Wi-Fi du téléphone</span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 w-full">
            {captiveParams.redirectUrl && (
              <a
                href={captiveParams.redirectUrl}
                rel="noopener noreferrer"
                className="vip-gold-gradient flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-xl font-display font-bold text-sm text-[#020817]"
              >
                <span>{t.card.continueToWeb}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={handleCheckConnectivity}
              disabled={healthChecking}
              className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-medium text-[#F8F7F2] transition-colors min-h-[44px]"
            >
              {healthChecking && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {healthResult === 'ok'
                  ? 'Connexion au portail vérifiée'
                  : healthResult === 'error'
                    ? 'Portail hors ligne'
                    : 'Vérifier la connectivité portail'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAx53PostLoginConfirmed(false)}
              className="text-xs text-[#F8F7F2]/65 hover:text-[#FFD76A] py-1.5"
            >
              Afficher le formulaire de connexion
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // UX State 7B & 8 & 9: Confirmed session via External Portal Gateway (Mode B)
  if (activeSession && activeSession.gatewayVerified) {
    const remainingMs = Math.max(0, activeSession.expiresAt - nowMs);
    return (
      <motion.div
        initial={prefersReduced ? false : {opacity: 0, scale: 0.97}}
        animate={{opacity: 1, scale: 1}}
        transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
        className="vip-glass-blue rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={prefersReduced ? false : {scale: 0.6, rotate: -12}}
            animate={{scale: 1, rotate: 0}}
            transition={{type: 'spring', stiffness: 260, damping: 18}}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00D99A]/15 border border-[#00D99A]/40 text-[#00D99A] shadow-[0_0_28px_rgba(0,217,154,0.28)]"
          >
            <LockOpen className="w-8 h-8" aria-hidden="true" />
          </motion.div>

          <h2 className="mt-5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#FFD76A]">
            {t.card.successTitle}
          </h2>
          <p className="mt-2 text-base font-medium text-[#F8F7F2]">{t.card.successBody1}</p>
          <p className="mt-1 text-sm text-[#00D99A] font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.card.successBody2}</span>
          </p>

          <div className="mt-6 w-full rounded-2xl bg-[#020817]/70 border border-white/10 p-4 text-left space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#F8F7F2]/60">{t.card.sessionRemaining}</span>
              <span className="font-mono-tabular text-sm font-semibold text-[#FFD76A]">
                {formatCountdown(remainingMs)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#F8F7F2]/60">IP</span>
              <span className="font-mono-tabular text-[#F8F7F2]">{activeSession.clientIp}</span>
            </div>
            {activeSession.clientMacMasked && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#F8F7F2]/60">MAC</span>
                <span className="font-mono-tabular text-[#F8F7F2]">
                  {activeSession.clientMacMasked}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#F8F7F2]/60">Session</span>
              <span className="text-[#F8F7F2] truncate max-w-[180px]">
                {activeSession.subjectLabel}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 w-full">
            {activeSession.redirectUrl && (
              <a
                href={activeSession.redirectUrl}
                rel="noopener noreferrer"
                className="vip-gold-gradient flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-xl font-display font-bold text-sm text-[#020817] shadow-[0_10px_28px_-6px_rgba(214,173,85,0.55)] hover:brightness-105 transition-all"
              >
                <span>{t.card.continueToWeb}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}

            {activeSession.supportsDisconnect && (
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={disconnecting}
                className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-sm font-medium text-[#F8F7F2] transition-colors min-h-[44px]"
              >
                {disconnecting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="w-4 h-4 text-[#D6AD55]" aria-hidden="true" />
                )}
                <span>{disconnecting ? t.card.disconnecting : t.card.disconnectButton}</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // UX State 5: Router / Gateway Unreachable
  if (unreachableError) {
    return (
      <motion.div
        initial={prefersReduced ? false : {opacity: 0, y: 8}}
        animate={{opacity: 1, y: 0}}
        className="vip-glass-blue rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-col items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/15 border border-red-400/40 text-red-300">
            <WifiOff className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-red-200">
              Routeur ou passerelle inaccessible
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F8F7F2]/85">{unreachableError}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
            <button
              type="button"
              onClick={() => setUnreachableError(null)}
              className="vip-gold-gradient flex-1 py-3 px-4 rounded-xl font-display text-xs sm:text-sm font-bold text-[#020817] min-h-[44px]"
            >
              {t.card.retryButton}
            </button>
            <a
              href={supportWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#00D99A]/15 border border-[#00D99A]/40 text-xs sm:text-sm font-semibold text-[#00D99A] min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp {supportManager}</span>
            </a>
          </div>
        </div>
      </motion.div>
    );
  }

  // UX State 6: Native Router Portal Required / External Mechanism Not Supported
  if (unverifiedGatewayState) {
    return (
      <motion.div
        initial={prefersReduced ? false : {opacity: 0, y: 8}}
        animate={{opacity: 1, y: 0}}
        className="vip-glass-blue rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-col items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6AD55]/15 border border-[#D6AD55]/40 text-[#FFD76A]">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#FFD76A]">
              {t.card.unverifiedTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F8F7F2]/85">
              {unverifiedGatewayState.message}
            </p>
            {unverifiedGatewayState.report && (
              <p className="mt-3 text-xs leading-relaxed text-[#F8F7F2]/75 bg-[#020817]/65 border border-white/10 rounded-xl p-3.5">
                {config?.gateway.mode === 'compatibility'
                  ? unverifiedGatewayState.report.compatibilityAlternative
                  : unverifiedGatewayState.report.routerSetupSummary}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
            <button
              type="button"
              onClick={onOpenHelp}
              className="flex-1 py-3 px-4 rounded-xl bg-[#1677FF]/20 hover:bg-[#1677FF]/30 border border-[#1677FF]/45 text-xs sm:text-sm font-semibold text-[#F8F7F2] transition-colors min-h-[44px]"
            >
              Configuration Archer AX53
            </button>
            <button
              type="button"
              onClick={() => setUnverifiedGatewayState(null)}
              className="py-3 px-4 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs sm:text-sm font-medium text-[#F8F7F2] transition-colors min-h-[44px]"
            >
              {t.card.unverifiedRetry}
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={prefersReduced ? false : {opacity: 0, y: 18}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1]}}
      className="vip-glass-blue rounded-3xl p-6 sm:p-8"
    >
      {/* Card Header with VIP CITY Logo & Animated Lock */}
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center justify-between w-full mb-3">
          <VipCrownLogo compact />
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : isFieldFocused
                  ? {scale: 1.08, rotate: [-4, 4, 0]}
                  : {scale: 1, rotate: 0}
            }
            transition={{duration: 0.3}}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-200 ${
              isFieldFocused
                ? 'bg-[#1677FF]/20 border-[#1677FF] text-[#FFD76A] shadow-[0_0_20px_rgba(22,119,255,0.4)]'
                : 'bg-[#D6AD55]/15 border-[#D6AD55]/45 text-[#FFD76A]'
            }`}
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
          </motion.div>
        </div>

        <h2 className="font-display text-2xl font-bold tracking-tight text-[#F8F7F2]">
          {config?.brandingConfig.welcomeTitle || 'Welcome to VIP CITY'}
        </h2>
        <p className="mt-1 text-xs font-medium tracking-wide text-[#FFD76A]">
          {config?.brandingConfig.welcomeSubtitle || 'Your Campus, Your Connection.'}
        </p>
        <p className="mt-1.5 text-xs text-[#F8F7F2]/70">{t.card.subtitle}</p>
      </div>

      {/* Optional Admin Announcement */}
      {config?.brandingConfig.announcement && (
        <div className="mt-4 rounded-xl bg-[#1677FF]/15 border border-[#1677FF]/35 px-3.5 py-2.5 text-xs text-[#F8F7F2]/90">
          {config.brandingConfig.announcement}
        </div>
      )}

      {/* Honest Mode Notice */}
      {config && !config.gateway.supportsExternalCaptivePortal && (
        <div className="mt-4 rounded-2xl bg-[#020817]/65 border border-white/10 p-3 text-xs leading-relaxed text-[#F8F7F2]/75 flex items-start gap-2.5">
          <Router className="w-4 h-4 text-[#D6AD55] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong className="text-[#F8F7F2]">{config.gateway.label}</strong> : l’autorisation réseau réelle est assurée par le portail du routeur ({config.networkConfig.routerAdminUrl}).
          </span>
        </div>
      )}

      {/* Unconfigured initial portal notice */}
      {config && !config.wifiConfigured && authMethod === 'password' && (
        <div className="mt-4 rounded-2xl bg-[#D6AD55]/12 border border-[#D6AD55]/40 p-3.5 text-xs text-[#F8F7F2]/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>{t.card.unconfiguredNotice}</span>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="px-3 py-2 rounded-lg bg-[#D6AD55] text-[#020817] font-semibold whitespace-nowrap shrink-0 hover:bg-[#FFD76A] transition-colors"
          >
            {t.card.configurePortalButton}
          </button>
        </div>
      )}

      {/* Auth Mode Segmented Tabs */}
      {availableModes.length > 1 && (
        <div
          role="tablist"
          aria-label="Mode de connexion"
          className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#020817]/75 border border-white/10"
        >
          {availableModes.map((mode) => {
            const active = authMethod === mode;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setAuthMethod(mode);
                  setErrorMessage(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap min-h-[38px] ${
                  active
                    ? 'bg-[#1677FF] text-white shadow-sm'
                    : 'text-[#F8F7F2]/70 hover:text-[#F8F7F2]'
                }`}
              >
                {mode === 'password' && <KeyRound className="w-3.5 h-3.5 shrink-0" />}
                {mode === 'credentials' && <UserCheck className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">
                  {mode === 'password' ? t.card.modePassword : t.card.modeCredentials}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Auth Form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        {authMethod === 'password' && (
          <div className="relative">
            <Lock
              className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${
                isFieldFocused ? 'text-[#1677FF]' : 'text-[#F8F7F2]/45'
              }`}
              aria-hidden="true"
            />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setIsFieldFocused(true)}
              onBlur={() => setIsFieldFocused(false)}
              placeholder={t.card.passwordPlaceholder}
              autoComplete="current-password"
              aria-label={t.card.passwordPlaceholder}
              className="w-full rounded-xl bg-[#020817]/75 pl-10 pr-12 py-3.5 text-sm text-[#F8F7F2] placeholder:text-[#F8F7F2]/45 border border-white/15 focus:border-[#1677FF] focus:outline-none focus:ring-2 focus:ring-[#1677FF]/35 transition-all min-h-[48px]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t.card.hidePassword : t.card.showPassword}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#F8F7F2]/65 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        )}

        {authMethod === 'credentials' && (
          <div className="space-y-3">
            <input
              type="text"
              value={residentId}
              onChange={(e) => setResidentId(e.target.value)}
              onFocus={() => setIsFieldFocused(true)}
              onBlur={() => setIsFieldFocused(false)}
              placeholder={t.card.residentIdPlaceholder}
              aria-label={t.card.residentIdPlaceholder}
              className="w-full rounded-xl bg-[#020817]/75 px-4 py-3.5 text-sm text-[#F8F7F2] placeholder:text-[#F8F7F2]/45 border border-white/15 focus:border-[#1677FF] focus:outline-none focus:ring-2 focus:ring-[#1677FF]/35 transition-all min-h-[48px]"
            />
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                onFocus={() => setIsFieldFocused(true)}
                onBlur={() => setIsFieldFocused(false)}
                placeholder={t.card.accessCodePlaceholder}
                aria-label={t.card.accessCodePlaceholder}
                className="w-full rounded-xl bg-[#020817]/75 pl-4 pr-12 py-3.5 text-sm text-[#F8F7F2] placeholder:text-[#F8F7F2]/45 border border-white/15 focus:border-[#1677FF] focus:outline-none focus:ring-2 focus:ring-[#1677FF]/35 transition-all min-h-[48px]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t.card.hidePassword : t.card.showPassword}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#F8F7F2]/65 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {/* Terms of Service acceptance */}
        <div className="flex items-start gap-2.5 text-xs text-[#F8F7F2]/85">
          <input
            id="vip-terms-checkbox"
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#020817] text-[#1677FF] focus:ring-[#1677FF] cursor-pointer"
          />
          <label htmlFor="vip-terms-checkbox" className="leading-snug cursor-pointer">
            {t.card.acceptTermsPrefix}
            <button
              type="button"
              onClick={onOpenTerms}
              className="text-[#FFD76A] hover:underline font-semibold focus:outline-none focus-visible:underline"
            >
              {t.card.acceptTermsLink}
            </button>
          </label>
        </div>

        {/* Expired / Error feedback */}
        {expiredNotice && !errorMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl bg-[#D6AD55]/15 border border-[#D6AD55]/45 px-3.5 py-2.5 text-xs text-[#FFD76A]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.card.expiredMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-red-500/15 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-200"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Primary Champagne Gold CTA */}
        <motion.button
          type="submit"
          disabled={submitting}
          whileHover={prefersReduced || submitting ? undefined : {y: -2, scale: 1.01}}
          whileTap={prefersReduced || submitting ? undefined : {scale: 0.98}}
          className="vip-gold-gradient w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl font-display font-bold text-sm sm:text-base tracking-wide text-[#020817] shadow-[0_14px_34px_-8px_rgba(214,173,85,0.65)] hover:shadow-[0_18px_40px_-6px_rgba(255,215,106,0.72)] transition-all min-h-[50px] disabled:opacity-65 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              <span>{t.card.connectingButton}</span>
            </>
          ) : (
            <>
              <Wifi className="w-5 h-5" aria-hidden="true" />
              <span>{t.card.connectButton}</span>
            </>
          )}
        </motion.button>
      </form>

      {/* Expandable Network Info & Assistance */}
      <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowNetworkInfo((v) => !v)}
            aria-expanded={showNetworkInfo}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA] hover:text-[#93C5FD] transition-colors py-1"
          >
            <Info className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Informations réseau (VIP_CITY)</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showNetworkInfo ? 'rotate-180' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F8F7F2]/75 hover:text-[#FFD76A] transition-colors py-1"
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.card.helpButton}</span>
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showNetworkInfo && (
            <motion.div
              initial={prefersReduced ? false : {opacity: 0, height: 0}}
              animate={{opacity: 1, height: 'auto'}}
              exit={prefersReduced ? undefined : {opacity: 0, height: 0}}
              className="overflow-hidden"
            >
              <div className="rounded-2xl bg-[#020817]/75 border border-white/10 p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#F8F7F2]/60">Nom du réseau</span>
                  <span className="font-mono-tabular font-semibold text-[#FFD76A]">
                    {config?.networkConfig.ssid || 'VIP_CITY'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#F8F7F2]/60">Fréquences</span>
                  <span className="text-[#F8F7F2]">
                    {config?.networkConfig.bands || '2,4 GHz et 5 GHz'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#F8F7F2]/60">Routeur</span>
                  <span className="text-[#F8F7F2] truncate max-w-[200px]">
                    {config?.networkConfig.routerModel || 'TP-Link Archer AX53'}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
                  <span className="text-[#F8F7F2]/70">Assistance ({supportManager})</span>
                  <a
                    href={supportWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tabular text-[#00D99A] hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{supportPhone}</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

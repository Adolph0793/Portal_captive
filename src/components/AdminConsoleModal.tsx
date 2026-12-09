import {useCallback, useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  Activity,
  AlertOctagon,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Router,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import type {
  AdminOverviewResponse,
  Ax3000Revision,
  GatewayMode,
  PortalConfigResponse,
} from '../types/portal';

interface AdminConsoleModalProps {
  open: boolean;
  onClose: () => void;
  config: PortalConfigResponse | null;
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  onConfigUpdated: () => void;
}

type AdminTab = 'dashboard' | 'network' | 'content' | 'logs';

export function AdminConsoleModal({
  open,
  onClose,
  config,
  adminToken,
  onAdminTokenChange,
  onConfigUpdated,
}: AdminConsoleModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [passcode, setPasscode] = useState('');
  const [initialWifiPassword, setInitialWifiPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copiedRedirect, setCopiedRedirect] = useState(false);

  // Config form fields
  const [newWifiPassword, setNewWifiPassword] = useState('');
  const [gatewayMode, setGatewayMode] = useState<GatewayMode>('native_tp_link');
  const [hardwareRev, setHardwareRev] = useState<Ax3000Revision>('AX53');
  const [enablePasswordMode, setEnablePasswordMode] = useState(true);
  const [enableCredentialsMode, setEnableCredentialsMode] = useState(true);
  const [allowRememberDevice, setAllowRememberDevice] = useState(false);
  const [sessionDurationMinutes, setSessionDurationMinutes] = useState(240);

  // Network / Branding / Terms / Support CMS fields
  const [ssid, setSsid] = useState('VIP_CITY');
  const [bands, setBands] = useState('2,4 GHz et 5 GHz');
  const [routerModel, setRouterModel] = useState('TP-Link Archer AX53 (AX3000 Gigabit Wi-Fi 6)');
  const [routerAdminUrl, setRouterAdminUrl] = useState('http://192.168.0.1');
  const [authTimeoutLabel, setAuthTimeoutLabel] = useState('Always');

  const [welcomeTitle, setWelcomeTitle] = useState('Welcome to VIP CITY');
  const [welcomeSubtitle, setWelcomeSubtitle] = useState('Your Campus, Your Connection.');
  const [announcement, setAnnouncement] = useState('');
  const [termsText, setTermsText] = useState('');

  const [managerName, setManagerName] = useState('Mr Adolph');
  const [whatsappNumber, setWhatsappNumber] = useState('+261 38 97 915 54');
  const [whatsappUrl, setWhatsappUrl] = useState('https://wa.me/261389791554');
  const [whatsappPrefill, setWhatsappPrefill] = useState('');

  // Resident access code creation
  const [residentId, setResidentId] = useState('');
  const [residentLabel, setResidentLabel] = useState('');
  const [accessCode, setAccessCode] = useState('');

  const fetchOverview = useCallback(async () => {
    if (!adminToken) return;
    setLoadingOverview(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: {Authorization: `Bearer ${adminToken}`},
      });
      if (res.status === 401) {
        onAdminTokenChange(null);
        return;
      }
      const data = (await res.json()) as AdminOverviewResponse;
      setOverview(data);
      setGatewayMode(data.gatewayMode);
      setHardwareRev(data.ax3000HardwareRevision);
      setEnablePasswordMode(data.policy.enablePasswordMode);
      setEnableCredentialsMode(data.policy.enableCredentialsMode);
      setAllowRememberDevice(data.policy.allowRememberDevice);
      setSessionDurationMinutes(data.policy.sessionDurationMinutes);

      setSsid(data.networkConfig.ssid);
      setBands(data.networkConfig.bands);
      setRouterModel(data.networkConfig.routerModel);
      setRouterAdminUrl(data.networkConfig.routerAdminUrl);
      setAuthTimeoutLabel(data.networkConfig.authTimeoutLabel);

      setWelcomeTitle(data.brandingConfig.welcomeTitle);
      setWelcomeSubtitle(data.brandingConfig.welcomeSubtitle);
      setAnnouncement(data.brandingConfig.announcement);
      setTermsText(data.termsText);

      setManagerName(data.supportConfig.managerName);
      setWhatsappNumber(data.supportConfig.whatsappNumber);
      setWhatsappUrl(data.supportConfig.whatsappUrl);
      setWhatsappPrefill(data.supportConfig.whatsappPrefill);
    } finally {
      setLoadingOverview(false);
    }
  }, [adminToken, onAdminTokenChange]);

  useEffect(() => {
    if (open && adminToken) {
      fetchOverview();
    }
  }, [open, adminToken, fetchOverview]);

  const handleClaimOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const isClaim = config && !config.adminConfigured;
      const endpoint = isClaim ? '/api/admin/claim' : '/api/admin/login';
      const payload = isClaim ? {passcode, initialWifiPassword} : {passcode};

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentification refusée.');
        return;
      }
      setPasscode('');
      setInitialWifiPassword('');
      onAdminTokenChange(data.token);
      onConfigUpdated();
    } catch {
      setAuthError('Erreur réseau lors de la connexion administrateur.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSaveMessage(null);
    setSaveError(null);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          wifiPassword: newWifiPassword.trim() || undefined,
          gatewayMode,
          ax3000HardwareRevision: hardwareRev,
          policy: {
            allowRememberDevice,
            enablePasswordMode,
            enableCredentialsMode,
            sessionDurationMinutes: Number(sessionDurationMinutes),
          },
          networkConfig: {
            ssid,
            bands,
            routerModel,
            routerAdminUrl,
            authTimeoutLabel,
          },
          brandingConfig: {
            welcomeTitle,
            welcomeSubtitle,
            announcement,
          },
          termsText,
          supportConfig: {
            managerName,
            whatsappNumber,
            whatsappUrl,
            whatsappPrefill,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || 'Échec de mise à jour.');
        return;
      }
      setNewWifiPassword('');
      setSaveMessage('Configuration enregistrée et appliquée au portail.');
      onConfigUpdated();
      fetchOverview();
    } catch {
      setSaveError('Impossible de sauvegarder la configuration.');
    }
  };

  const handleCreateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSaveError(null);
    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({residentId, residentLabel, accessCode}),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || 'Erreur de création.');
        return;
      }
      setResidentId('');
      setResidentLabel('');
      setAccessCode('');
      setSaveMessage(`Code d’accès créé pour ${data.voucher.residentId}.`);
      fetchOverview();
    } catch {
      setSaveError('Erreur réseau.');
    }
  };

  const handleDeleteVoucher = async (id: string) => {
    if (!adminToken) return;
    await fetch(`/api/admin/vouchers/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${adminToken}`},
    });
    fetchOverview();
  };

  const handleRevokeSession = async (id: string) => {
    if (!adminToken) return;
    await fetch(`/api/admin/sessions/${encodeURIComponent(id)}/revoke`, {
      method: 'POST',
      headers: {Authorization: `Bearer ${adminToken}`},
    });
    fetchOverview();
  };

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Administration Réseau VIP CITY"
        >
          <motion.div
            initial={{opacity: 0, y: 16, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.98}}
            className="vip-glass-blue w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-[#FFD76A]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#F8F7F2]">
                  Administration VIP CITY — {overview?.supportConfig.managerName || 'Mr Adolph'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="p-2 rounded-xl text-[#F8F7F2]/70 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!adminToken ? (
              <form onSubmit={handleClaimOrLogin} className="mt-6 max-w-md mx-auto space-y-4">
                <div className="vip-surface rounded-2xl p-4 text-xs leading-relaxed text-[#F8F7F2]/80">
                  {config && !config.adminConfigured
                    ? 'Première mise en route : définissez votre mot de passe administrateur (8 caractères min.) et le mot de passe du portail.'
                    : 'Saisissez votre mot de passe administrateur pour accéder au tableau de bord, à la configuration Archer AX53 et aux journaux.'}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#F8F7F2]/80 mb-1.5">
                    Mot de passe administrateur
                  </label>
                  <input
                    type="password"
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Minimum 8 caractères"
                    className="w-full rounded-xl bg-[#020817]/80 px-4 py-3 text-sm text-[#F8F7F2] border border-white/15 focus:border-[#1677FF] focus:outline-none"
                  />
                </div>

                {config && !config.adminConfigured && !config.wifiConfigured && (
                  <div>
                    <label className="block text-xs font-medium text-[#F8F7F2]/80 mb-1.5">
                      Mot de passe portail (optionnel maintenant)
                    </label>
                    <input
                      type="password"
                      value={initialWifiPassword}
                      onChange={(e) => setInitialWifiPassword(e.target.value)}
                      placeholder="Définir le mot de passe..."
                      className="w-full rounded-xl bg-[#020817]/80 px-4 py-3 text-sm text-[#F8F7F2] border border-white/15 focus:border-[#1677FF] focus:outline-none"
                    />
                  </div>
                )}

                {authError && (
                  <p className="text-xs text-red-300 bg-red-500/15 border border-red-400/35 rounded-xl px-3.5 py-2.5">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="vip-gold-gradient w-full py-3 px-5 rounded-xl font-display text-sm font-bold text-[#020817] flex items-center justify-center gap-2"
                >
                  {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {config && !config.adminConfigured
                      ? 'Initialiser et ouvrir l’administration'
                      : 'Déverrouiller l’administration'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="mt-5 space-y-5">
                {/* Top bar controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#00D99A] font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Session administrateur sécurisée</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={fetchOverview}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 text-xs text-[#F8F7F2] hover:bg-white/15"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
                      <span>Actualiser</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdminTokenChange(null)}
                      className="px-3 py-1.5 rounded-lg bg-white/8 text-xs text-[#F8F7F2]/80 hover:text-white"
                    >
                      Verrouiller
                    </button>
                  </div>
                </div>

                {/* Admin Navigation Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-[#020817]/80 border border-white/10">
                  {(
                    [
                      {id: 'dashboard', label: 'Tableau de bord', icon: Activity},
                      {id: 'network', label: 'Réseau & Mode', icon: Router},
                      {id: 'content', label: 'Accueil & Support', icon: FileText},
                      {id: 'logs', label: 'Codes & Journaux', icon: AlertOctagon},
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
                          activeTab === item.id
                            ? 'bg-[#1677FF] text-white'
                            : 'text-[#F8F7F2]/70 hover:text-[#F8F7F2]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {saveMessage && (
                  <p className="text-xs text-[#00D99A] bg-[#00D99A]/12 border border-[#00D99A]/35 rounded-xl px-4 py-2.5">
                    {saveMessage}
                  </p>
                )}
                {saveError && (
                  <p className="text-xs text-red-300 bg-red-500/15 border border-red-400/35 rounded-xl px-4 py-2.5">
                    {saveError}
                  </p>
                )}

                {/* TAB 1: DASHBOARD */}
                {activeTab === 'dashboard' && overview && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div className="vip-surface rounded-2xl p-4">
                        <span className="text-[#F8F7F2]/60">Mode actif</span>
                        <p className="mt-1.5 font-display text-sm font-bold text-[#FFD76A]">
                          {overview.gatewayMode === 'native_tp_link'
                            ? 'Mode A · Natif AX53'
                            : overview.gatewayMode === 'external_portal'
                              ? 'Mode B · External Portal'
                              : 'Mode C · Compatibilité'}
                        </p>
                      </div>
                      <div className="vip-surface rounded-2xl p-4">
                        <span className="text-[#F8F7F2]/60">Redirections AX53 reçues</span>
                        <p className="mt-1.5 font-mono-tabular text-xl font-bold text-[#F8F7F2]">
                          {overview.realMetrics.redirectArrivalsRecorded}
                        </p>
                      </div>
                      <div className="vip-surface rounded-2xl p-4">
                        <span className="text-[#F8F7F2]/60">Tentatives refusées</span>
                        <p className="mt-1.5 font-mono-tabular text-xl font-bold text-[#F8F7F2]">
                          {overview.realMetrics.failedAttemptsRecorded}
                        </p>
                      </div>
                      <div className="vip-surface rounded-2xl p-4">
                        <span className="text-[#F8F7F2]/60">Erreurs techniques</span>
                        <p className="mt-1.5 font-mono-tabular text-xl font-bold text-[#F8F7F2]">
                          {overview.realMetrics.technicalErrorsCount}
                        </p>
                      </div>
                    </div>

                    <div className="vip-surface rounded-2xl p-5 space-y-3 text-xs">
                      <h3 className="font-display text-base font-bold text-[#FFD76A]">
                        État du portail & Configuration Redirect URL
                      </h3>
                      <p className="text-[#F8F7F2]/80 leading-relaxed">
                        {overview.compatibilityReport.routerSetupSummary}
                      </p>
                      {recommendedRedirectUrl && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-[#020817]/80 border border-white/10 p-3">
                          <div className="min-w-0">
                            <span className="block text-[11px] text-[#F8F7F2]/60">
                              URL à coller dans 192.168.0.1 &gt; Guest Network &gt; Redirect URL :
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
                            {copiedRedirect ? (
                              <Check className="w-3.5 h-3.5 text-[#00D99A]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedRedirect ? 'Copié' : 'Copier'}</span>
                          </button>
                        </div>
                      )}
                      <p className="text-[#F8F7F2]/60">
                        Clients connectés sur le routeur : Indisponible via API (consultez la liste des clients connectés directement dans {overview.networkConfig.routerAdminUrl}).
                      </p>
                    </div>
                  </div>
                )}

                {/* TAB 2: NETWORK & 3-MODE ARCHITECTURE */}
                {activeTab === 'network' && (
                  <form onSubmit={handleSaveConfig} className="vip-surface rounded-2xl p-5 space-y-4">
                    <h3 className="font-display text-base font-bold text-[#FFD76A] flex items-center gap-2">
                      <KeyRound className="w-4 h-4" />
                      Architecture 3 Modes & Configuration Réseau
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Mode d’intégration actif
                        </label>
                        <select
                          disabled={overview?.gatewayEnvLocked}
                          value={gatewayMode}
                          onChange={(e) => setGatewayMode(e.target.value as GatewayMode)}
                          className="w-full rounded-xl bg-[#020817] px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15 focus:border-[#1677FF] focus:outline-none disabled:opacity-55"
                        >
                          <option value="native_tp_link">
                            Mode A · Natif TP-Link Archer AX53 + Redirect URL
                          </option>
                          <option value="external_portal">
                            Mode B · External Portal (Passerelle externe compatible)
                          </option>
                          <option value="compatibility">
                            Mode C · Compatibilité (AP Mode + passerelle amont)
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Modèle / Révision TP-Link
                        </label>
                        <select
                          value={hardwareRev}
                          onChange={(e) => setHardwareRev(e.target.value as Ax3000Revision)}
                          className="w-full rounded-xl bg-[#020817] px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15 focus:border-[#1677FF] focus:outline-none"
                        >
                          <option value="AX53">TP-Link Archer AX53 (AX3000)</option>
                          <option value="V1">Archer AX3000 V1</option>
                          <option value="V2">Archer AX3000 V2</option>
                          <option value="V2.6">Archer AX3000 V2.6</option>
                          <option value="PRO">Archer AX3000 Pro</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Nom du réseau Wi-Fi (SSID)
                        </label>
                        <input
                          type="text"
                          value={ssid}
                          onChange={(e) => setSsid(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm font-mono-tabular text-[#F8F7F2] border border-white/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Bandes Wi-Fi
                        </label>
                        <input
                          type="text"
                          value={bands}
                          onChange={(e) => setBands(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Modèle affiché du routeur
                        </label>
                        <input
                          type="text"
                          value={routerModel}
                          onChange={(e) => setRouterModel(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Authentication Timeout routeur
                        </label>
                        <input
                          type="text"
                          value={authTimeoutLabel}
                          onChange={(e) => setAuthTimeoutLabel(e.target.value)}
                          placeholder="Always"
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Interface d’administration routeur
                        </label>
                        <input
                          type="url"
                          value={routerAdminUrl}
                          onChange={(e) => setRouterAdminUrl(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm font-mono-tabular text-[#F8F7F2] border border-white/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          {overview?.wifiConfigured
                            ? 'Nouveau mot de passe portail (laisser vide pour conserver)'
                            : 'Définir le mot de passe portail'}
                        </label>
                        <input
                          type="password"
                          disabled={overview?.wifiEnvManaged}
                          value={newWifiPassword}
                          onChange={(e) => setNewWifiPassword(e.target.value)}
                          placeholder={
                            overview?.wifiEnvManaged
                              ? 'Géré via VIPCITY_WIFI_PASSWORD'
                              : 'Min. 4 caractères'
                          }
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15 disabled:opacity-50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enablePasswordMode}
                          onChange={(e) => setEnablePasswordMode(e.target.checked)}
                          className="rounded border-white/30 bg-[#020817]"
                        />
                        <span>Mode Mot de passe</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enableCredentialsMode}
                          onChange={(e) => setEnableCredentialsMode(e.target.checked)}
                          className="rounded border-white/30 bg-[#020817]"
                        />
                        <span>Mode Identifiant résident</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowRememberDevice}
                          onChange={(e) => setAllowRememberDevice(e.target.checked)}
                          className="rounded border-white/30 bg-[#020817]"
                        />
                        <span>Mémoriser appareil (Mode B)</span>
                      </label>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="vip-gold-gradient px-5 py-2.5 rounded-xl font-display text-xs font-bold text-[#020817]"
                      >
                        Enregistrer la configuration réseau
                      </button>
                    </div>
                  </form>
                )}

                {/* TAB 3: CONTENT, TERMS & SUPPORT CMS */}
                {activeTab === 'content' && (
                  <form onSubmit={handleSaveConfig} className="vip-surface rounded-2xl p-5 space-y-4">
                    <h3 className="font-display text-base font-bold text-[#FFD76A]">
                      Messages d’accueil, Conditions d’utilisation & Support
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Titre d’accueil de la carte Wi-Fi
                        </label>
                        <input
                          type="text"
                          value={welcomeTitle}
                          onChange={(e) => setWelcomeTitle(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Sous-titre d’accueil
                        </label>
                        <input
                          type="text"
                          value={welcomeSubtitle}
                          onChange={(e) => setWelcomeSubtitle(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                        Message d’annonce aux étudiants (laisser vide pour masquer)
                      </label>
                      <input
                        type="text"
                        value={announcement}
                        onChange={(e) => setAnnouncement(e.target.value)}
                        placeholder="Ex: Maintenance prévue ce dimanche à 23h..."
                        className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                        Conditions d’utilisation
                      </label>
                      <textarea
                        rows={5}
                        value={termsText}
                        onChange={(e) => setTermsText(e.target.value)}
                        className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-xs leading-relaxed text-[#F8F7F2] border border-white/15"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Responsable support
                        </label>
                        <input
                          type="text"
                          value={managerName}
                          onChange={(e) => setManagerName(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Numéro WhatsApp
                        </label>
                        <input
                          type="text"
                          value={whatsappNumber}
                          onChange={(e) => setWhatsappNumber(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm font-mono-tabular text-[#F8F7F2] border border-white/15"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                          Lien WhatsApp
                        </label>
                        <input
                          type="url"
                          value={whatsappUrl}
                          onChange={(e) => setWhatsappUrl(e.target.value)}
                          className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm font-mono-tabular text-[#F8F7F2] border border-white/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#F8F7F2]/75 mb-1">
                        Message prérempli WhatsApp
                      </label>
                      <input
                        type="text"
                        value={whatsappPrefill}
                        onChange={(e) => setWhatsappPrefill(e.target.value)}
                        className="w-full rounded-xl bg-[#020817]/80 px-3.5 py-2.5 text-sm text-[#F8F7F2] border border-white/15"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="vip-gold-gradient px-5 py-2.5 rounded-xl font-display text-xs font-bold text-[#020817]"
                      >
                        Enregistrer les contenus et le support
                      </button>
                    </div>
                  </form>
                )}

                {/* TAB 4: RESIDENT CODES, EVENTS & TECHNICAL ERRORS */}
                {activeTab === 'logs' && (
                  <div className="space-y-5">
                    <div className="vip-surface rounded-2xl p-5 space-y-4">
                      <h3 className="font-display text-base font-bold text-[#FFD76A] flex items-center gap-2">
                        <UserCheck className="w-4 h-4" />
                        Codes Résidents
                      </h3>

                      <form
                        onSubmit={handleCreateVoucher}
                        className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                      >
                        <input
                          type="text"
                          required
                          value={residentId}
                          onChange={(e) => setResidentId(e.target.value)}
                          placeholder="ID (ex: CH-204)"
                          className="rounded-xl bg-[#020817]/80 px-3 py-2.5 text-xs text-[#F8F7F2] border border-white/15"
                        />
                        <input
                          type="text"
                          value={residentLabel}
                          onChange={(e) => setResidentLabel(e.target.value)}
                          placeholder="Nom / Chambre"
                          className="rounded-xl bg-[#020817]/80 px-3 py-2.5 text-xs text-[#F8F7F2] border border-white/15"
                        />
                        <input
                          type="text"
                          required
                          value={accessCode}
                          onChange={(e) => setAccessCode(e.target.value)}
                          placeholder="Code d’accès (min 4)"
                          className="rounded-xl bg-[#020817]/80 px-3 py-2.5 text-xs text-[#F8F7F2] border border-white/15"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 px-4 py-2.5 text-xs font-semibold text-white"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Créer Code</span>
                        </button>
                      </form>

                      {overview && overview.vouchers.length > 0 && (
                        <div className="divide-y divide-white/8 text-xs">
                          {overview.vouchers.map((v) => (
                            <div
                              key={v.id}
                              className="py-2.5 flex items-center justify-between gap-4"
                            >
                              <div>
                                <span className="font-semibold text-[#F8F7F2]">{v.residentId}</span>
                                <span className="text-[#F8F7F2]/60 ml-2">· {v.residentLabel}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteVoucher(v.id)}
                                aria-label={`Supprimer ${v.residentId}`}
                                className="p-1.5 rounded-lg text-red-300 hover:bg-red-500/15"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {overview && overview.activeSessions.length > 0 && (
                      <div className="vip-surface rounded-2xl p-5 space-y-3">
                        <h3 className="font-display text-base font-bold text-[#FFD76A]">
                          Sessions externes actives ({overview.activeSessions.length})
                        </h3>
                        <div className="divide-y divide-white/8 text-xs">
                          {overview.activeSessions.map((s) => (
                            <div
                              key={s.id}
                              className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                            >
                              <div>
                                <p className="font-semibold text-[#F8F7F2]">{s.subjectLabel}</p>
                                <p className="font-mono-tabular text-[#F8F7F2]/60">IP {s.clientIp}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRevokeSession(s.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-200 hover:bg-red-500/25"
                              >
                                <UserX className="w-3.5 h-3.5" />
                                <span>Révoquer</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div className="vip-surface rounded-2xl p-5 space-y-3">
                        <h3 className="font-display text-base font-bold text-[#FFD76A]">
                          Historique des événements
                        </h3>
                        {!overview || overview.auditLogs.length === 0 ? (
                          <p className="text-xs text-[#F8F7F2]/60">Aucun événement enregistré.</p>
                        ) : (
                          <div className="max-h-56 overflow-y-auto divide-y divide-white/8 text-xs">
                            {overview.auditLogs.map((log) => (
                              <div key={log.id} className="py-2 space-y-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono-tabular text-[#60A5FA]">{log.event}</span>
                                  <span className="font-mono-tabular text-[11px] text-[#F8F7F2]/50">
                                    {new Date(log.timestamp).toLocaleTimeString()} · {log.clientIp}
                                  </span>
                                </div>
                                <p className="text-[#F8F7F2]/80">{log.detail}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="vip-surface rounded-2xl p-5 space-y-3">
                        <h3 className="font-display text-base font-bold text-red-300">
                          Journal des erreurs techniques
                        </h3>
                        {!overview || overview.technicalErrors.length === 0 ? (
                          <p className="text-xs text-[#F8F7F2]/60">
                            Aucune erreur technique enregistrée.
                          </p>
                        ) : (
                          <div className="max-h-56 overflow-y-auto divide-y divide-white/8 text-xs">
                            {overview.technicalErrors.map((err) => (
                              <div key={err.id} className="py-2 space-y-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono-tabular text-red-300">{err.code}</span>
                                  <span className="font-mono-tabular text-[11px] text-[#F8F7F2]/50">
                                    {new Date(err.timestamp).toLocaleTimeString()} · {err.source}
                                  </span>
                                </div>
                                <p className="text-[#F8F7F2]/80">{err.message}</p>
                              </div>
                            ))}
                          </div>
                        )}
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

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AuditLogEntry,
  Ax3000Revision,
  BrandingConfig,
  CaptiveSessionRecord,
  GatewayMode,
  NetworkConfig,
  PortalSecurityPolicy,
  PortalStateData,
  ResidentVoucherRecord,
  SupportConfig,
  TechnicalErrorEntry,
} from './types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const STATE_FILE = path.join(DATA_DIR, 'portal-state.json');

export function resolveGatewayModeFromEnv(): {
  mode: GatewayMode;
  envValue: string | null;
  envValid: boolean;
} {
  const raw = process.env.VIPCITY_GATEWAY_MODE?.trim() || null;
  if (!raw || raw === 'native_tp_link' || raw === 'tp_link_ax3000_stock') {
    return {mode: 'native_tp_link', envValue: raw, envValid: true};
  }
  if (raw === 'external_portal' || raw === 'compatibility') {
    return {mode: raw, envValue: raw, envValid: true};
  }
  console.warn(
    `[VIP CITY] VIPCITY_GATEWAY_MODE="${raw}" non reconnu. Bascule vers "native_tp_link".`,
  );
  return {mode: 'native_tp_link', envValue: raw, envValid: false};
}

export function resolveAx3000RevisionFromEnv(): Ax3000Revision {
  const raw = process.env.VIPCITY_AX3000_REVISION?.trim().toUpperCase();
  if (raw === 'AX53' || raw === 'V1' || raw === 'V2' || raw === 'V2.6' || raw === 'PRO') {
    return raw;
  }
  return 'AX53';
}

const DEFAULT_POLICY: PortalSecurityPolicy = {
  allowRememberDevice: false,
  enablePasswordMode: true,
  enableCredentialsMode: true,
  sessionDurationMinutes: 240,
  maxFailedAttempts: 6,
};

const DEFAULT_NETWORK: NetworkConfig = {
  ssid: 'VIP_CITY',
  bands: '2,4 GHz et 5 GHz',
  routerModel: 'TP-Link Archer AX53 (AX3000 Gigabit Wi-Fi 6)',
  routerAdminUrl: 'http://192.168.0.1',
  authTimeoutLabel: 'Always',
};

const DEFAULT_BRANDING: BrandingConfig = {
  welcomeTitle: 'Welcome to VIP CITY',
  welcomeSubtitle: 'Your Campus, Your Connection.',
  announcement: '',
};

const DEFAULT_TERMS = [
  '1. Objet du réseau VIP CITY : L’accès Wi-Fi VIP_CITY (2,4 GHz et 5 GHz) est réservé aux résidents autorisés de la cité universitaire pour leurs études, recherches et communications.',
  '2. Authentification routeur et portail : Sur le routeur TP-Link Archer AX53, la validation réelle de l’accès réseau est effectuée par le portail invité intégré au routeur (Simple Password), puis redirigée vers VIP CITY.',
  '3. Sécurité et usage responsable : Aucun mot de passe n’est stocké en clair. Les tentatives répétées erronées déclenchent un blocage temporaire. Tout contournement ou usage abusif entraîne la révocation de l’accès.',
  '4. Support technique : Administration assurée par Mr Adolph via WhatsApp (+261 38 97 915 54).',
].join('\n\n');

const DEFAULT_SUPPORT: SupportConfig = {
  managerName: 'Mr Adolph',
  whatsappNumber: '+261 38 97 915 54',
  whatsappUrl: 'https://wa.me/261389791554',
  whatsappPrefill:
    "Bonjour Mr Adolph, je rencontre un problème avec ma connexion Wi-Fi VIP CITY. Pouvez-vous m'aider ?",
};

function createDefaultState(): PortalStateData {
  return {
    adminPasscodeHash: null,
    wifiPasswordHash: null,
    policy: {...DEFAULT_POLICY},
    gatewayMode: resolveGatewayModeFromEnv().mode,
    ax3000HardwareRevision: resolveAx3000RevisionFromEnv(),
    networkConfig: {...DEFAULT_NETWORK},
    brandingConfig: {...DEFAULT_BRANDING},
    termsText: DEFAULT_TERMS,
    supportConfig: {...DEFAULT_SUPPORT},
    vouchers: [],
    sessions: [],
    auditLogs: [],
    technicalErrors: [],
  };
}

class PortalStore {
  private state: PortalStateData;

  constructor() {
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): PortalStateData {
    try {
      if (!fs.existsSync(STATE_FILE)) {
        return createDefaultState();
      }
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PortalStateData>;
      const defaults = createDefaultState();
      const envRevision = process.env.VIPCITY_AX3000_REVISION?.trim().toUpperCase();
      const validParsedRev =
        parsed.ax3000HardwareRevision === 'AX53' ||
        parsed.ax3000HardwareRevision === 'V1' ||
        parsed.ax3000HardwareRevision === 'V2' ||
        parsed.ax3000HardwareRevision === 'V2.6' ||
        parsed.ax3000HardwareRevision === 'PRO'
          ? parsed.ax3000HardwareRevision
          : defaults.ax3000HardwareRevision;

      const parsedMode = parsed.gatewayMode;
      const validMode: GatewayMode =
        parsedMode === 'native_tp_link' ||
        parsedMode === 'external_portal' ||
        parsedMode === 'compatibility'
          ? parsedMode
          : defaults.gatewayMode;

      return {
        adminPasscodeHash:
          typeof parsed.adminPasscodeHash === 'string' ? parsed.adminPasscodeHash : null,
        wifiPasswordHash:
          typeof parsed.wifiPasswordHash === 'string' ? parsed.wifiPasswordHash : null,
        policy: {
          ...defaults.policy,
          ...(parsed.policy ?? {}),
        },
        gatewayMode: process.env.VIPCITY_GATEWAY_MODE ? defaults.gatewayMode : validMode,
        ax3000HardwareRevision:
          envRevision === 'AX53' ||
          envRevision === 'V1' ||
          envRevision === 'V2' ||
          envRevision === 'V2.6' ||
          envRevision === 'PRO'
            ? envRevision
            : validParsedRev,
        networkConfig: {...defaults.networkConfig, ...(parsed.networkConfig ?? {})},
        brandingConfig: {...defaults.brandingConfig, ...(parsed.brandingConfig ?? {})},
        termsText: typeof parsed.termsText === 'string' && parsed.termsText.trim() ? parsed.termsText : defaults.termsText,
        supportConfig: {...defaults.supportConfig, ...(parsed.supportConfig ?? {})},
        vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs.slice(0, 200) : [],
        technicalErrors: Array.isArray(parsed.technicalErrors)
          ? parsed.technicalErrors.slice(0, 100)
          : [],
      };
    } catch {
      return createDefaultState();
    }
  }

  private persist(): void {
    fs.mkdirSync(DATA_DIR, {recursive: true});
    const tmpFile = path.join(DATA_DIR, `portal-state.${crypto.randomUUID()}.tmp`);
    fs.writeFileSync(tmpFile, JSON.stringify(this.state, null, 2), {encoding: 'utf8', mode: 0o600});
    fs.renameSync(tmpFile, STATE_FILE);
  }

  public getState(): PortalStateData {
    this.pruneExpiredSessions();
    return this.state;
  }

  public isAdminConfigured(): boolean {
    const envPass = process.env.VIPCITY_ADMIN_PASSCODE?.trim();
    return Boolean(envPass) || Boolean(this.state.adminPasscodeHash);
  }

  public isAdminEnvManaged(): boolean {
    return Boolean(process.env.VIPCITY_ADMIN_PASSCODE?.trim());
  }

  public isWifiConfigured(): boolean {
    const envWifi = process.env.VIPCITY_WIFI_PASSWORD?.trim();
    return Boolean(envWifi) || Boolean(this.state.wifiPasswordHash);
  }

  public isWifiEnvManaged(): boolean {
    return Boolean(process.env.VIPCITY_WIFI_PASSWORD?.trim());
  }

  public setAdminPasscodeHash(hash: string): void {
    this.state.adminPasscodeHash = hash;
    this.persist();
  }

  public setWifiPasswordHash(hash: string): void {
    this.state.wifiPasswordHash = hash;
    this.persist();
  }

  public setGatewayMode(mode: GatewayMode): void {
    this.state.gatewayMode = mode;
    this.persist();
  }

  public setAx3000HardwareRevision(rev: Ax3000Revision): void {
    this.state.ax3000HardwareRevision = rev;
    this.persist();
  }

  public updatePolicy(patch: Partial<PortalSecurityPolicy>): PortalSecurityPolicy {
    this.state.policy = {...this.state.policy, ...patch};
    this.persist();
    return this.state.policy;
  }

  public updateNetworkConfig(patch: Partial<NetworkConfig>): NetworkConfig {
    this.state.networkConfig = {...this.state.networkConfig, ...patch};
    this.persist();
    return this.state.networkConfig;
  }

  public updateBrandingConfig(patch: Partial<BrandingConfig>): BrandingConfig {
    this.state.brandingConfig = {...this.state.brandingConfig, ...patch};
    this.persist();
    return this.state.brandingConfig;
  }

  public setTermsText(text: string): void {
    this.state.termsText = text;
    this.persist();
  }

  public updateSupportConfig(patch: Partial<SupportConfig>): SupportConfig {
    this.state.supportConfig = {...this.state.supportConfig, ...patch};
    this.persist();
    return this.state.supportConfig;
  }

  public addVoucher(voucher: ResidentVoucherRecord): void {
    this.state.vouchers.unshift(voucher);
    this.persist();
  }

  public deleteVoucher(id: string): boolean {
    const before = this.state.vouchers.length;
    this.state.vouchers = this.state.vouchers.filter((v) => v.id !== id);
    if (this.state.vouchers.length !== before) {
      this.persist();
      return true;
    }
    return false;
  }

  public addSession(session: CaptiveSessionRecord): void {
    this.pruneExpiredSessions(false);
    this.state.sessions.unshift(session);
    this.persist();
  }

  public findActiveSessionById(id: string): CaptiveSessionRecord | null {
    const now = Date.now();
    const session = this.state.sessions.find((s) => s.id === id);
    if (!session || session.revoked || session.expiresAt <= now) {
      return null;
    }
    return session;
  }

  public revokeSession(id: string): CaptiveSessionRecord | null {
    const session = this.state.sessions.find((s) => s.id === id);
    if (!session) return null;
    session.revoked = true;
    this.persist();
    return session;
  }

  public getActiveSessions(): CaptiveSessionRecord[] {
    const now = Date.now();
    return this.state.sessions.filter((s) => !s.revoked && s.expiresAt > now);
  }

  public appendAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): void {
    const fullEntry: AuditLogEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      ...entry,
    };
    this.state.auditLogs.unshift(fullEntry);
    if (this.state.auditLogs.length > 200) {
      this.state.auditLogs = this.state.auditLogs.slice(0, 200);
    }
    this.persist();
  }

  public appendTechnicalError(entry: Omit<TechnicalErrorEntry, 'id' | 'timestamp'>): void {
    const fullEntry: TechnicalErrorEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      ...entry,
    };
    this.state.technicalErrors.unshift(fullEntry);
    if (this.state.technicalErrors.length > 100) {
      this.state.technicalErrors = this.state.technicalErrors.slice(0, 100);
    }
    this.persist();
  }

  private pruneExpiredSessions(saveIfChanged = true): void {
    const now = Date.now();
    const cutoff = now - 24 * 60 * 60 * 1000;
    const before = this.state.sessions.length;
    this.state.sessions = this.state.sessions.filter((s) => s.expiresAt > cutoff);
    if (saveIfChanged && this.state.sessions.length !== before) {
      this.persist();
    }
  }
}

export const portalStore = new PortalStore();

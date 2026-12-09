export type LanguageCode = 'fr' | 'en' | 'mg';

export type GatewayMode = 'native_tp_link' | 'external_portal' | 'compatibility';

export type Ax3000Revision = 'AX53' | 'V1' | 'V2' | 'V2.6' | 'PRO';

export type AuthMethod = 'password' | 'credentials';

export interface PortalSecurityPolicy {
  allowRememberDevice: boolean;
  enablePasswordMode: boolean;
  enableCredentialsMode: boolean;
  sessionDurationMinutes: number;
  maxFailedAttempts: number;
}

export interface NetworkConfig {
  ssid: string;
  bands: string;
  routerModel: string;
  routerAdminUrl: string;
  authTimeoutLabel: string;
}

export interface BrandingConfig {
  welcomeTitle: string;
  welcomeSubtitle: string;
  announcement: string;
}

export interface SupportConfig {
  managerName: string;
  whatsappNumber: string;
  whatsappUrl: string;
  whatsappPrefill: string;
}

export interface Ax3000CompatibilityReport {
  revision: Ax3000Revision;
  modelName: string;
  nativeRouterPortalSupported: boolean;
  postAuthRedirectUrlSupported: boolean;
  loginPageCustomizationSupported: boolean;
  externalPortalApiSupported: boolean;
  sessionParamsForwarded: boolean;
  remoteMacAuthSupported: boolean;
  summary: string;
  routerSetupSummary: string;
  compatibilityAlternative: string;
}

export interface PortalConfigResponse {
  brand: string;
  subtitle: string;
  wifiConfigured: boolean;
  adminConfigured: boolean;
  policy: PortalSecurityPolicy;
  networkConfig: NetworkConfig;
  brandingConfig: BrandingConfig;
  termsText: string;
  supportConfig: SupportConfig;
  gateway: {
    mode: GatewayMode;
    label: string;
    supportsDisconnect: boolean;
    supportsExternalCaptivePortal: boolean;
    envValid?: boolean;
  };
  ax3000HardwareRevision: Ax3000Revision;
  compatibilityReport: Ax3000CompatibilityReport;
}

export interface GatewayTelemetrySnapshot {
  telemetryAvailable: boolean;
  sourceLabel: string;
  gatewayMode: GatewayMode;
  gatewayOnline: boolean;
  supportsDisconnect: boolean;
  supportsExternalCaptivePortal: boolean;
  connectedDevices: number | null;
  activeSessions: number | null;
  uptimePercent: number | null;
  availableBandwidthMbps: number | null;
  serviceState: 'operational' | 'native_router_managed' | 'compatibility_mode' | 'unavailable';
  unavailableReason: string | null;
  measuredAt: number;
}

export interface ActiveClientSession {
  id: string;
  authMethod: AuthMethod;
  subjectLabel: string;
  clientIp: string;
  clientMacMasked: string | null;
  gatewayMode: GatewayMode;
  gatewayVerified: boolean;
  supportsDisconnect: boolean;
  redirectUrl: string | null;
  issuedAt: number;
  expiresAt: number;
}

export interface AdminOverviewResponse {
  adminEnvManaged: boolean;
  wifiEnvManaged: boolean;
  gatewayEnvLocked: boolean;
  wifiConfigured: boolean;
  policy: PortalSecurityPolicy;
  gatewayMode: GatewayMode;
  ax3000HardwareRevision: Ax3000Revision;
  compatibilityReport: Ax3000CompatibilityReport;
  networkConfig: NetworkConfig;
  brandingConfig: BrandingConfig;
  termsText: string;
  supportConfig: SupportConfig;
  realMetrics: {
    activeExternalSessions: number;
    residentCodesCount: number;
    failedAttemptsRecorded: number;
    redirectArrivalsRecorded: number;
    technicalErrorsCount: number;
  };
  activeSessions: Array<ActiveClientSession>;
  vouchers: Array<{
    id: string;
    residentId: string;
    residentLabel: string;
    createdAt: number;
    expiresAt: number | null;
    revoked: boolean;
  }>;
  auditLogs: Array<{
    id: string;
    timestamp: number;
    event: string;
    method: string;
    subject: string;
    clientIp: string;
    clientMac: string | null;
    gatewayMode: GatewayMode;
    detail: string;
  }>;
  technicalErrors: Array<{
    id: string;
    timestamp: number;
    source: string;
    code: string;
    message: string;
  }>;
}

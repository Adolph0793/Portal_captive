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

export interface ResidentVoucherRecord {
  id: string;
  residentId: string;
  residentLabel: string;
  accessCodeHash: string;
  createdAt: number;
  expiresAt: number | null;
  revoked: boolean;
}

export interface CaptiveSessionRecord {
  id: string;
  tokenHash: string;
  authMethod: AuthMethod;
  subjectLabel: string;
  clientIp: string;
  clientMac: string | null;
  gatewayMode: GatewayMode;
  gatewayVerified: boolean;
  redirectUrl: string | null;
  issuedAt: number;
  expiresAt: number;
  revoked: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: number;
  event:
    | 'auth_portal_verified'
    | 'auth_gateway_confirmed'
    | 'auth_failed'
    | 'auth_rate_limited'
    | 'gateway_unsupported'
    | 'gateway_unreachable'
    | 'ax53_redirect_arrived'
    | 'session_disconnected'
    | 'session_revoked'
    | 'admin_login'
    | 'admin_claimed'
    | 'config_updated'
    | 'voucher_created'
    | 'voucher_deleted';
  method: AuthMethod | 'admin' | 'system';
  subject: string;
  clientIp: string;
  clientMac: string | null;
  gatewayMode: GatewayMode;
  detail: string;
}

export interface TechnicalErrorEntry {
  id: string;
  timestamp: number;
  source: string;
  code: string;
  message: string;
}

export interface PortalStateData {
  adminPasscodeHash: string | null;
  wifiPasswordHash: string | null;
  policy: PortalSecurityPolicy;
  gatewayMode: GatewayMode;
  ax3000HardwareRevision: Ax3000Revision;
  networkConfig: NetworkConfig;
  brandingConfig: BrandingConfig;
  termsText: string;
  supportConfig: SupportConfig;
  vouchers: ResidentVoucherRecord[];
  sessions: CaptiveSessionRecord[];
  auditLogs: AuditLogEntry[];
  technicalErrors: TechnicalErrorEntry[];
}

export interface CaptiveQueryContext {
  clientMac: string | null;
  clientIp: string;
  ssid: string | null;
  redirectUrl: string | null;
  gatewayToken: string | null;
}

export interface GatewayAuthorizationResult {
  gatewayVerified: boolean;
  supportsDisconnect: boolean;
  gatewayStatusCode:
    | 'AUTHORIZED'
    | 'NATIVE_ROUTER_PORTAL_REQUIRED'
    | 'COMPATIBILITY_MODE_INFO'
    | 'EXTERNAL_GATEWAY_UNCONFIGURED'
    | 'ROUTER_UNREACHABLE'
    | 'GATEWAY_REJECTED';
  message: string;
  redirectUrl: string | null;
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

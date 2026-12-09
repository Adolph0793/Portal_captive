import type {
  Ax3000Revision,
  CaptiveQueryContext,
  CaptiveSessionRecord,
  GatewayAuthorizationResult,
  GatewayMode,
  GatewayTelemetrySnapshot,
} from '../types.ts';

export interface GatewayAdapter {
  readonly mode: GatewayMode;
  readonly label: string;
  readonly supportsDisconnect: boolean;
  readonly supportsExternalCaptivePortal: boolean;

  authorizeClient(
    ctx: CaptiveQueryContext,
    session: CaptiveSessionRecord,
    durationSeconds: number,
  ): Promise<GatewayAuthorizationResult>;

  deauthorizeClient(session: CaptiveSessionRecord): Promise<{ok: boolean; message: string}>;

  getTelemetry(activeSessionsCount: number): Promise<GatewayTelemetrySnapshot>;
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

export function getAx3000CompatibilityReport(
  revision: Ax3000Revision,
): Ax3000CompatibilityReport {
  switch (revision) {
    case 'AX53':
      return {
        revision: 'AX53',
        modelName: 'TP-Link Archer AX53 (AX3000 Gigabit Wi-Fi 6)',
        nativeRouterPortalSupported: true,
        postAuthRedirectUrlSupported: true,
        loginPageCustomizationSupported: true,
        externalPortalApiSupported: false,
        sessionParamsForwarded: false,
        remoteMacAuthSupported: false,
        summary:
          'Le TP-Link Archer AX53 intègre son propre portail invité (Guest Network Security : Portal, Simple Password, Timeout : Always) avec personnalisation locale du Login Page et redirection post-connexion via Redirect URL. En revanche, son firmware ne propose aucune API externe pour qu’un site tiers autorise un client ou reçoive des paramètres MAC/session.',
        routerSetupSummary:
          'Configurez dans 192.168.0.1 > Advanced > Guest Network : Security = Portal, Authentication Type = Simple Password, Authentication Timeout = Always, activez Redirect = Enabled vers l’URL de VIP CITY (?ax53=redirected), et personnalisez Login Page (titre ≤ 31 car., conditions ≤ 1023 car., logo < 100 Ko).',
        compatibilityAlternative:
          'Si une authentification par formulaire externe avec gestion individuelle par utilisateur/MAC devient indispensable plus tard, passez l’Archer AX53 en mode Point d’Accès (AP Mode) derrière une passerelle dédiée (OpenNDS, CoovaChilli, OPNsense ou MikroTik).',
      };
    case 'V1':
    case 'V2':
    case 'V2.6':
    case 'PRO':
      return {
        revision,
        modelName: `TP-Link Archer AX3000 (${revision})`,
        nativeRouterPortalSupported: revision === 'PRO' || revision === 'V2.6',
        postAuthRedirectUrlSupported: revision === 'PRO' || revision === 'V2.6',
        loginPageCustomizationSupported: revision === 'PRO' || revision === 'V2.6',
        externalPortalApiSupported: false,
        sessionParamsForwarded: false,
        remoteMacAuthSupported: false,
        summary:
          'Les firmwares résidentiels TP-Link Archer AX3000 ne disposent d’aucune API d’autorisation externe par adresse MAC ni de transmission de jeton de session vers un serveur tiers.',
        routerSetupSummary:
          'Lorsque votre firmware propose Guest Network > Security : Portal, utilisez l’authentification Simple Password du routeur et pointez Redirect URL vers VIP CITY pour l’accueil post-connexion.',
        compatibilityAlternative:
          'Pour un contrôle externe complet par serveur Node.js, placez le routeur en AP Mode derrière une passerelle captive compatible (OPNsense, MikroTik Hotspot ou OpenNDS).',
      };
  }
}

function validateSafeExternalUrl(raw: string | undefined): URL | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === '169.254.169.254' ||
      host === 'metadata.google.internal' ||
      host === 'localhost' ||
      host === '127.0.0.1'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Mode A: Native TP-Link Archer AX53 Built-in Portal + Post-Auth Redirect URL
class NativeTpLinkAdapter implements GatewayAdapter {
  public readonly mode = 'native_tp_link' as const;
  public readonly label = 'Mode A · Portail Natif TP-Link Archer AX53 + Redirect URL';
  public readonly supportsDisconnect = false;
  public readonly supportsExternalCaptivePortal = false;

  public async authorizeClient(): Promise<GatewayAuthorizationResult> {
    return {
      gatewayVerified: false,
      supportsDisconnect: false,
      gatewayStatusCode: 'NATIVE_ROUTER_PORTAL_REQUIRED',
      message:
        'Mot de passe vérifié sur le serveur VIP CITY. Sur le TP-Link Archer AX53, le déblocage réel d’Internet s’effectue exclusivement sur la Login Page interne du routeur (192.168.0.1) avant la redirection automatique vers VIP CITY.',
      redirectUrl: null,
    };
  }

  public async deauthorizeClient(): Promise<{ok: boolean; message: string}> {
    return {
      ok: false,
      message:
        'En mode natif Archer AX53 (Timeout : Always), l’appareil reste autorisé sur le routeur jusqu’à déconnexion manuelle du Wi-Fi ou suppression dans 192.168.0.1.',
    };
  }

  public async getTelemetry(): Promise<GatewayTelemetrySnapshot> {
    return {
      telemetryAvailable: false,
      sourceLabel: 'Mode Natif TP-Link Archer AX53 (192.168.0.1)',
      gatewayMode: this.mode,
      gatewayOnline: true,
      supportsDisconnect: false,
      supportsExternalCaptivePortal: false,
      connectedDevices: null,
      activeSessions: null,
      uptimePercent: null,
      availableBandwidthMbps: null,
      serviceState: 'native_router_managed',
      unavailableReason:
        'Statistiques routeur momentanément indisponibles : le firmware Archer AX53 gère les clients localement sans API de télémétrie externe.',
      measuredAt: Date.now(),
    };
  }
}

// Mode B: External Portal Gateway (only active when a compatible external gateway URL is configured)
class ExternalPortalAdapter implements GatewayAdapter {
  public readonly mode = 'external_portal' as const;
  public readonly label = 'Mode B · External Portal (Passerelle externe compatible)';
  public readonly supportsDisconnect = true;
  public readonly supportsExternalCaptivePortal = true;

  private getConfig() {
    const baseUrl = validateSafeExternalUrl(process.env.EXTERNAL_PORTAL_API_URL);
    const apiSecret = process.env.EXTERNAL_PORTAL_API_SECRET?.trim() || '';
    return {baseUrl, apiSecret};
  }

  public async authorizeClient(
    ctx: CaptiveQueryContext,
    session: CaptiveSessionRecord,
    durationSeconds: number,
  ): Promise<GatewayAuthorizationResult> {
    const {baseUrl, apiSecret} = this.getConfig();
    if (!baseUrl) {
      return {
        gatewayVerified: false,
        supportsDisconnect: false,
        gatewayStatusCode: 'EXTERNAL_GATEWAY_UNCONFIGURED',
        message:
          'Mode External Portal impossible sur TP-Link Archer AX53 stock seul : aucune passerelle externe compatible (EXTERNAL_PORTAL_API_URL) n’est configurée sur le serveur.',
        redirectUrl: null,
      };
    }

    try {
      const headers: Record<string, string> = {'Content-Type': 'application/json'};
      if (apiSecret) {
        headers.Authorization = `Bearer ${apiSecret}`;
      }
      const res = await fetch(new URL('/authorize', baseUrl), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          sessionId: session.id,
          clientIp: ctx.clientIp,
          clientMac: ctx.clientMac,
          gatewayToken: ctx.gatewayToken,
          durationSeconds,
        }),
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) {
        return {
          gatewayVerified: false,
          supportsDisconnect: true,
          gatewayStatusCode: 'GATEWAY_REJECTED',
          message: `La passerelle externe a refusé l’autorisation (HTTP ${res.status}).`,
          redirectUrl: null,
        };
      }

      const data = (await res.json()) as {authorized?: boolean; message?: string};
      if (!data.authorized) {
        return {
          gatewayVerified: false,
          supportsDisconnect: true,
          gatewayStatusCode: 'GATEWAY_REJECTED',
          message: data.message || 'Autorisation refusée par la passerelle externe.',
          redirectUrl: null,
        };
      }

      return {
        gatewayVerified: true,
        supportsDisconnect: true,
        gatewayStatusCode: 'AUTHORIZED',
        message: 'Accès Internet confirmé par la passerelle externe.',
        redirectUrl: ctx.redirectUrl,
      };
    } catch {
      return {
        gatewayVerified: false,
        supportsDisconnect: true,
        gatewayStatusCode: 'ROUTER_UNREACHABLE',
        message: 'Passerelle réseau externe inaccessible ou délai dépassé.',
        redirectUrl: null,
      };
    }
  }

  public async deauthorizeClient(
    session: CaptiveSessionRecord,
  ): Promise<{ok: boolean; message: string}> {
    const {baseUrl, apiSecret} = this.getConfig();
    if (!baseUrl) {
      return {ok: false, message: 'Aucune passerelle externe configurée.'};
    }
    try {
      const headers: Record<string, string> = {'Content-Type': 'application/json'};
      if (apiSecret) headers.Authorization = `Bearer ${apiSecret}`;
      const res = await fetch(new URL('/deauthorize', baseUrl), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          sessionId: session.id,
          clientIp: session.clientIp,
          clientMac: session.clientMac,
        }),
        signal: AbortSignal.timeout(5000),
      });
      return res.ok
        ? {ok: true, message: 'Session révoquée sur la passerelle.'}
        : {ok: false, message: `Erreur HTTP ${res.status} lors de la révocation.`};
    } catch {
      return {ok: false, message: 'Passerelle externe inaccessible.'};
    }
  }

  public async getTelemetry(activeSessionsCount: number): Promise<GatewayTelemetrySnapshot> {
    const {baseUrl} = this.getConfig();
    if (!baseUrl) {
      return {
        telemetryAvailable: false,
        sourceLabel: 'Mode External Portal (Passerelle externe non raccordée)',
        gatewayMode: this.mode,
        gatewayOnline: false,
        supportsDisconnect: false,
        supportsExternalCaptivePortal: false,
        connectedDevices: null,
        activeSessions: activeSessionsCount,
        uptimePercent: null,
        availableBandwidthMbps: null,
        serviceState: 'unavailable',
        unavailableReason:
          'Statistiques momentanément indisponibles : aucune passerelle externe compatible n’est reliée (Archer AX53 ne expose pas d’API externe).',
        measuredAt: Date.now(),
      };
    }

    return {
      telemetryAvailable: false,
      sourceLabel: 'Passerelle externe configurée',
      gatewayMode: this.mode,
      gatewayOnline: true,
      supportsDisconnect: true,
      supportsExternalCaptivePortal: true,
      connectedDevices: null,
      activeSessions: activeSessionsCount,
      uptimePercent: null,
      availableBandwidthMbps: null,
      serviceState: 'operational',
      unavailableReason:
        'Statistiques matérielles détaillées non remontées par la passerelle.',
      measuredAt: Date.now(),
    };
  }
}

// Mode C: Compatibility Mode (Architectural guidance without pretending direct control)
class CompatibilityModeAdapter implements GatewayAdapter {
  public readonly mode = 'compatibility' as const;
  public readonly label = 'Mode C · Compatibilité (Passerelle tierce en amont / AP Mode)';
  public readonly supportsDisconnect = false;
  public readonly supportsExternalCaptivePortal = false;

  public async authorizeClient(): Promise<GatewayAuthorizationResult> {
    return {
      gatewayVerified: false,
      supportsDisconnect: false,
      gatewayStatusCode: 'COMPATIBILITY_MODE_INFO',
      message:
        'Mode Compatibilité actif : vérifiez les identifiants confirmés côté portail, puis connectez l’Archer AX53 en mode Point d’Accès (AP Mode) derrière une passerelle captive compatible (OpenNDS / OPNsense / MikroTik) pour activer l’autorisation réseau automatique.',
      redirectUrl: null,
    };
  }

  public async deauthorizeClient(): Promise<{ok: boolean; message: string}> {
    return {
      ok: false,
      message: 'Révocation distante non disponible tant qu’aucune passerelle amont n’est reliée.',
    };
  }

  public async getTelemetry(): Promise<GatewayTelemetrySnapshot> {
    return {
      telemetryAvailable: false,
      sourceLabel: 'Mode Compatibilité (Architecture AP Mode + Passerelle amont)',
      gatewayMode: this.mode,
      gatewayOnline: false,
      supportsDisconnect: false,
      supportsExternalCaptivePortal: false,
      connectedDevices: null,
      activeSessions: null,
      uptimePercent: null,
      availableBandwidthMbps: null,
      serviceState: 'compatibility_mode',
      unavailableReason:
        'Statistiques momentanément indisponibles en mode Compatibilité sans sonde active.',
      measuredAt: Date.now(),
    };
  }
}

const adapters: Record<GatewayMode, GatewayAdapter> = {
  native_tp_link: new NativeTpLinkAdapter(),
  external_portal: new ExternalPortalAdapter(),
  compatibility: new CompatibilityModeAdapter(),
};

export function getGatewayAdapter(mode: GatewayMode): GatewayAdapter {
  return adapters[mode] ?? adapters.native_tp_link;
}

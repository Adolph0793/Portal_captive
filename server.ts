import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import {
  getAx3000CompatibilityReport,
  getGatewayAdapter,
} from './server/adapters/gateway.ts';
import {
  createSignedToken,
  hashSecret,
  maskMacAddress,
  normalizeMacAddress,
  sanitizeRedirectUrl,
  sha256Hex,
  verifyPlaintextConstantTime,
  verifySecretHash,
  verifySignedToken,
} from './server/crypto.ts';
import {authRateLimiter} from './server/rateLimit.ts';
import {portalStore, resolveGatewayModeFromEnv} from './server/store.ts';
import type {
  AuthMethod,
  Ax3000Revision,
  CaptiveQueryContext,
  CaptiveSessionRecord,
  GatewayMode,
} from './server/types.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || '0.0.0.0';
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = process.env.VIPCITY_ADMIN_PASSCODE?.trim();
  if (envPass) {
    return verifyPlaintextConstantTime(candidate, envPass);
  }
  return verifySecretHash(candidate, portalStore.getState().adminPasscodeHash);
}

function verifySharedWifiPassword(candidate: string): boolean {
  const envWifi = process.env.VIPCITY_WIFI_PASSWORD?.trim();
  if (envWifi) {
    return verifyPlaintextConstantTime(candidate, envWifi);
  }
  return verifySecretHash(candidate, portalStore.getState().wifiPasswordHash);
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({error: 'Authentification administrateur requise.'});
    return;
  }
  const payload = verifySignedToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(401).json({error: 'Session administrateur invalide ou expirée.'});
    return;
  }
  next();
}

function sanitizePlainText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return cleaned.slice(0, maxLen);
}

async function startServer() {
  const gatewayEnvStatus = resolveGatewayModeFromEnv();
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '64kb'}));

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Health probe for client connectivity verification
  app.get('/api/portal/health', (_req, res) => {
    res.json({
      ok: true,
      timestamp: Date.now(),
      gatewayMode: portalStore.getState().gatewayMode,
    });
  });

  // Public portal configuration (zero secrets exposed)
  app.get('/api/portal/config', (_req, res) => {
    const state = portalStore.getState();
    const adapter = getGatewayAdapter(state.gatewayMode);
    const compatibilityReport = getAx3000CompatibilityReport(state.ax3000HardwareRevision);

    res.json({
      brand: 'VIP CITY',
      subtitle: 'UNIVERSITY RESIDENCE',
      wifiConfigured: portalStore.isWifiConfigured(),
      adminConfigured: portalStore.isAdminConfigured(),
      policy: state.policy,
      networkConfig: state.networkConfig,
      brandingConfig: state.brandingConfig,
      termsText: state.termsText,
      supportConfig: state.supportConfig,
      gateway: {
        mode: adapter.mode,
        label: adapter.label,
        supportsDisconnect: adapter.supportsDisconnect,
        supportsExternalCaptivePortal: adapter.supportsExternalCaptivePortal,
        envValid: gatewayEnvStatus.envValid,
      },
      ax3000HardwareRevision: state.ax3000HardwareRevision,
      compatibilityReport,
    });
  });

  // Real telemetry only
  app.get('/api/portal/stats', async (_req, res) => {
    const state = portalStore.getState();
    const adapter = getGatewayAdapter(state.gatewayMode);
    const activeSessions = portalStore.getActiveSessions();
    const snapshot = await adapter.getTelemetry(activeSessions.length);
    res.json(snapshot);
  });

  // TP-Link Archer AX53 / AX3000 compatibility analyzer
  app.get('/api/portal/network-analysis', (req, res) => {
    const rev = typeof req.query.revision === 'string' ? req.query.revision.toUpperCase() : '';
    const validRev: Ax3000Revision =
      rev === 'AX53' || rev === 'V1' || rev === 'V2' || rev === 'V2.6' || rev === 'PRO'
        ? rev
        : portalStore.getState().ax3000HardwareRevision;
    res.json(getAx3000CompatibilityReport(validRev));
  });

  // Log genuine arrival via Archer AX53 Redirect URL (does NOT bypass router auth)
  app.post('/api/portal/redirect-arrival', (req, res) => {
    const clientIp = getClientIp(req);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const marker = typeof body.marker === 'string' ? body.marker.slice(0, 40) : 'ax53_redirect';
    const state = portalStore.getState();

    portalStore.appendAuditLog({
      event: 'ax53_redirect_arrived',
      method: 'system',
      subject: 'Redirect URL AX53',
      clientIp,
      clientMac: null,
      gatewayMode: state.gatewayMode,
      detail: `Arrivée détectée depuis la redirection post-authentification du routeur (${marker}).`,
    });

    res.json({
      acknowledged: true,
      mode: state.gatewayMode,
      routerModel: state.networkConfig.routerModel,
      ssid: state.networkConfig.ssid,
    });
  });

  // Validate active client captive session (External Portal Mode B only)
  app.get('/api/portal/session', (req, res) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.json({active: false});
      return;
    }
    const payload = verifySignedToken(token);
    if (!payload || payload.role !== 'client') {
      res.json({active: false, expired: true});
      return;
    }
    const session = portalStore.findActiveSessionById(payload.sid);
    if (!session || !session.gatewayVerified) {
      res.json({active: false, expired: true});
      return;
    }
    const adapter = getGatewayAdapter(session.gatewayMode);
    res.json({
      active: true,
      session: {
        id: session.id,
        authMethod: session.authMethod,
        subjectLabel: session.subjectLabel,
        clientIp: session.clientIp,
        clientMacMasked: maskMacAddress(session.clientMac),
        gatewayMode: session.gatewayMode,
        gatewayVerified: session.gatewayVerified,
        supportsDisconnect: adapter.supportsDisconnect,
        redirectUrl: session.redirectUrl,
        issuedAt: session.issuedAt,
        expiresAt: session.expiresAt,
      },
    });
  });

  // Portal authentication endpoint
  app.post('/api/portal/authenticate', async (req, res) => {
    const clientIp = getClientIp(req);
    const state = portalStore.getState();
    const adapter = getGatewayAdapter(state.gatewayMode);
    const body = (req.body ?? {}) as Record<string, unknown>;

    const method = body.method as AuthMethod;
    if (method !== 'password' && method !== 'credentials') {
      res.status(400).json({error: 'Méthode d’authentification invalide.'});
      return;
    }

    if (body.termsAccepted !== true) {
      res.status(400).json({
        error: 'Vous devez accepter les conditions d’utilisation pour vous connecter.',
      });
      return;
    }

    const rateKey = `portal:${clientIp}`;
    const rateCheck = authRateLimiter.check(rateKey, state.policy.maxFailedAttempts);
    if (!rateCheck.allowed) {
      portalStore.appendAuditLog({
        event: 'auth_rate_limited',
        method,
        subject: 'client',
        clientIp,
        clientMac: null,
        gatewayMode: state.gatewayMode,
        detail: `Blocage temporaire après tentatives répétées (${rateCheck.retryAfterSeconds}s).`,
      });
      res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds));
      res.status(429).json({
        error: `Trop de tentatives échouées. Réessayez dans ${Math.ceil(rateCheck.retryAfterSeconds / 60)} minute(s).`,
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      });
      return;
    }

    const rawCtx = (body.captiveContext ?? {}) as Record<string, unknown>;
    const captiveCtx: CaptiveQueryContext = {
      clientMac: normalizeMacAddress(rawCtx.clientMac),
      clientIp,
      ssid: typeof rawCtx.ssid === 'string' ? rawCtx.ssid.slice(0, 64) : null,
      redirectUrl: sanitizeRedirectUrl(rawCtx.redirectUrl),
      gatewayToken:
        typeof rawCtx.gatewayToken === 'string' ? rawCtx.gatewayToken.slice(0, 256) : null,
    };

    let verified = false;
    let subjectLabel = 'Résident VIP CITY';

    if (method === 'password') {
      if (!state.policy.enablePasswordMode) {
        res.status(403).json({error: 'La connexion par mot de passe partagé est désactivée.'});
        return;
      }
      if (!portalStore.isWifiConfigured()) {
        portalStore.appendTechnicalError({
          source: 'portal.authenticate',
          code: 'WIFI_UNCONFIGURED',
          message: 'Tentative de connexion alors que le mot de passe portail n’est pas encore défini.',
        });
        res.status(503).json({
          error:
            'Le mot de passe du portail n’a pas encore été configuré par l’administrateur.',
          code: 'WIFI_UNCONFIGURED',
        });
        return;
      }
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.length < 1 || password.length > 128) {
        res.status(400).json({error: 'Veuillez saisir le mot de passe Wi-Fi.'});
        return;
      }
      verified = verifySharedWifiPassword(password);
    } else if (method === 'credentials') {
      if (!state.policy.enableCredentialsMode) {
        res.status(403).json({error: 'La connexion par identifiant résident est désactivée.'});
        return;
      }
      const residentId = typeof body.residentId === 'string' ? body.residentId.trim() : '';
      const accessCode = typeof body.accessCode === 'string' ? body.accessCode.trim() : '';
      if (!residentId || !accessCode || residentId.length > 64 || accessCode.length > 128) {
        res.status(400).json({error: 'Identifiant résident et code d’accès requis.'});
        return;
      }
      const now = Date.now();
      const voucher = state.vouchers.find(
        (v) =>
          !v.revoked &&
          v.residentId.toLowerCase() === residentId.toLowerCase() &&
          (!v.expiresAt || v.expiresAt > now),
      );
      if (voucher && verifySecretHash(accessCode, voucher.accessCodeHash)) {
        verified = true;
        subjectLabel = `${voucher.residentLabel} (${voucher.residentId})`;
      }
    }

    if (!verified) {
      authRateLimiter.recordFailure(rateKey, state.policy.maxFailedAttempts);
      portalStore.appendAuditLog({
        event: 'auth_failed',
        method,
        subject:
          method === 'credentials' && typeof body.residentId === 'string'
            ? body.residentId.slice(0, 32)
            : 'client',
        clientIp,
        clientMac: maskMacAddress(captiveCtx.clientMac),
        gatewayMode: state.gatewayMode,
        detail: 'Mot de passe ou identifiant refusé.',
      });
      res.status(401).json({
        error:
          method === 'password'
            ? 'Mot de passe incorrect. Vérifiez votre saisie ou contactez Mr Adolph.'
            : 'Identifiant ou code d’accès invalide ou expiré.',
      });
      return;
    }

    authRateLimiter.clear(rateKey);

    const now = Date.now();
    const durationSeconds = state.policy.sessionDurationMinutes * 60;
    const sessionId = crypto.randomUUID();
    const provisionalSession: CaptiveSessionRecord = {
      id: sessionId,
      tokenHash: '',
      authMethod: method,
      subjectLabel,
      clientIp,
      clientMac: captiveCtx.clientMac,
      gatewayMode: state.gatewayMode,
      gatewayVerified: false,
      redirectUrl: captiveCtx.redirectUrl,
      issuedAt: now,
      expiresAt: now + durationSeconds * 1000,
      revoked: false,
    };

    const gatewayResult = await adapter.authorizeClient(
      captiveCtx,
      provisionalSession,
      durationSeconds,
    );

    if (!gatewayResult.gatewayVerified) {
      const isUnreachable = gatewayResult.gatewayStatusCode === 'ROUTER_UNREACHABLE';
      if (isUnreachable) {
        portalStore.appendTechnicalError({
          source: `gateway.${state.gatewayMode}`,
          code: gatewayResult.gatewayStatusCode,
          message: gatewayResult.message,
        });
      }

      portalStore.appendAuditLog({
        event: isUnreachable ? 'gateway_unreachable' : 'gateway_unsupported',
        method,
        subject: subjectLabel,
        clientIp,
        clientMac: maskMacAddress(captiveCtx.clientMac),
        gatewayMode: state.gatewayMode,
        detail: `${gatewayResult.gatewayStatusCode}: ${gatewayResult.message}`,
      });

      res.status(isUnreachable ? 502 : 200).json({
        authenticated: true,
        gatewayVerified: false,
        gatewayMode: state.gatewayMode,
        gatewayStatusCode: gatewayResult.gatewayStatusCode,
        message: gatewayResult.message,
        redirectUrl: captiveCtx.redirectUrl,
        compatibilityReport: getAx3000CompatibilityReport(state.ax3000HardwareRevision),
      });
      return;
    }

    // Only reached when a real external gateway affirmatively confirmed authorization
    const clientToken = createSignedToken({
      sub: subjectLabel,
      role: 'client',
      sid: sessionId,
      exp: provisionalSession.expiresAt,
    });
    provisionalSession.tokenHash = sha256Hex(clientToken);
    provisionalSession.gatewayVerified = true;
    provisionalSession.redirectUrl = gatewayResult.redirectUrl;

    portalStore.addSession(provisionalSession);
    portalStore.appendAuditLog({
      event: 'auth_gateway_confirmed',
      method,
      subject: subjectLabel,
      clientIp,
      clientMac: maskMacAddress(captiveCtx.clientMac),
      gatewayMode: state.gatewayMode,
      detail: 'Autorisation Internet confirmée par la passerelle externe.',
    });

    res.json({
      authenticated: true,
      gatewayVerified: true,
      gatewayMode: state.gatewayMode,
      gatewayStatusCode: gatewayResult.gatewayStatusCode,
      message: gatewayResult.message,
      token: clientToken,
      session: {
        id: provisionalSession.id,
        authMethod: provisionalSession.authMethod,
        subjectLabel: provisionalSession.subjectLabel,
        clientIp: provisionalSession.clientIp,
        clientMacMasked: maskMacAddress(provisionalSession.clientMac),
        gatewayMode: provisionalSession.gatewayMode,
        gatewayVerified: true,
        supportsDisconnect: gatewayResult.supportsDisconnect,
        redirectUrl: provisionalSession.redirectUrl,
        issuedAt: provisionalSession.issuedAt,
        expiresAt: provisionalSession.expiresAt,
      },
    });
  });

  app.post('/api/portal/disconnect', async (req, res) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({error: 'Aucune session active à déconnecter.'});
      return;
    }
    const payload = verifySignedToken(token);
    if (!payload || payload.role !== 'client') {
      res.status(401).json({error: 'Jeton de session invalide.'});
      return;
    }
    const session = portalStore.findActiveSessionById(payload.sid);
    if (!session) {
      res.json({disconnected: true, message: 'Session déjà terminée.'});
      return;
    }

    const adapter = getGatewayAdapter(session.gatewayMode);
    if (!adapter.supportsDisconnect) {
      res.status(400).json({
        error:
          'Le mode actif ne prend pas en charge la déconnexion distante depuis le portail.',
      });
      return;
    }

    const result = await adapter.deauthorizeClient(session);
    portalStore.revokeSession(session.id);
    portalStore.appendAuditLog({
      event: 'session_disconnected',
      method: session.authMethod,
      subject: session.subjectLabel,
      clientIp: session.clientIp,
      clientMac: maskMacAddress(session.clientMac),
      gatewayMode: session.gatewayMode,
      detail: result.message,
    });

    res.json({
      disconnected: true,
      gatewayConfirmed: result.ok,
      message: result.message,
    });
  });

  // Admin First-Run Bootstrap Claim
  app.post('/api/admin/claim', (req, res) => {
    if (portalStore.isAdminConfigured()) {
      res.status(409).json({
        error: 'Un mot de passe administrateur est déjà configuré. Utilisez la connexion standard.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    const initialWifiPassword =
      typeof body.initialWifiPassword === 'string' ? body.initialWifiPassword.trim() : '';

    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({
        error: 'Le code administrateur doit contenir entre 8 et 128 caractères.',
      });
      return;
    }

    portalStore.setAdminPasscodeHash(hashSecret(passcode));
    if (initialWifiPassword.length >= 4 && !portalStore.isWifiEnvManaged()) {
      portalStore.setWifiPasswordHash(hashSecret(initialWifiPassword));
    }

    const clientIp = getClientIp(req);
    portalStore.appendAuditLog({
      event: 'admin_claimed',
      method: 'admin',
      subject: portalStore.getState().supportConfig.managerName,
      clientIp,
      clientMac: null,
      gatewayMode: portalStore.getState().gatewayMode,
      detail: 'Configuration initiale de l’espace administrateur effectuée.',
    });

    const token = createSignedToken({
      sub: 'admin',
      role: 'admin',
      sid: crypto.randomUUID(),
      exp: Date.now() + 4 * 60 * 60 * 1000,
    });

    res.json({token, claimed: true});
  });

  // Admin Login
  app.post('/api/admin/login', (req, res) => {
    const clientIp = getClientIp(req);
    const rateKey = `admin:${clientIp}`;
    const rateCheck = authRateLimiter.check(rateKey, 5);
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds));
      res.status(429).json({
        error: `Trop de tentatives administrateur. Patientez ${rateCheck.retryAfterSeconds}s.`,
      });
      return;
    }

    if (!portalStore.isAdminConfigured()) {
      res.status(409).json({
        error: 'Accès administrateur non initialisé. Effectuez la configuration initiale.',
        needsClaim: true,
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode : '';
    if (!passcode || !verifyAdminPassword(passcode)) {
      authRateLimiter.recordFailure(rateKey, 5);
      portalStore.appendTechnicalError({
        source: 'admin.login',
        code: 'ADMIN_AUTH_FAILED',
        message: `Échec de connexion administrateur depuis ${clientIp}.`,
      });
      res.status(401).json({error: 'Code administrateur invalide.'});
      return;
    }

    authRateLimiter.clear(rateKey);
    portalStore.appendAuditLog({
      event: 'admin_login',
      method: 'admin',
      subject: portalStore.getState().supportConfig.managerName,
      clientIp,
      clientMac: null,
      gatewayMode: portalStore.getState().gatewayMode,
      detail: 'Connexion administrateur réussie.',
    });

    const token = createSignedToken({
      sub: 'admin',
      role: 'admin',
      sid: crypto.randomUUID(),
      exp: Date.now() + 4 * 60 * 60 * 1000,
    });

    res.json({token});
  });

  // Admin Overview (Protected)
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const state = portalStore.getState();
    const activeSessions = portalStore.getActiveSessions().map((s) => ({
      id: s.id,
      authMethod: s.authMethod,
      subjectLabel: s.subjectLabel,
      clientIp: s.clientIp,
      clientMacMasked: maskMacAddress(s.clientMac),
      gatewayMode: s.gatewayMode,
      gatewayVerified: s.gatewayVerified,
      supportsDisconnect: getGatewayAdapter(s.gatewayMode).supportsDisconnect,
      issuedAt: s.issuedAt,
      expiresAt: s.expiresAt,
    }));

    const vouchers = state.vouchers.map((v) => ({
      id: v.id,
      residentId: v.residentId,
      residentLabel: v.residentLabel,
      createdAt: v.createdAt,
      expiresAt: v.expiresAt,
      revoked: v.revoked,
    }));

    const failedAttemptsCount = state.auditLogs.filter((l) => l.event === 'auth_failed').length;
    const redirectArrivalsCount = state.auditLogs.filter(
      (l) => l.event === 'ax53_redirect_arrived',
    ).length;

    res.json({
      adminEnvManaged: portalStore.isAdminEnvManaged(),
      wifiEnvManaged: portalStore.isWifiEnvManaged(),
      gatewayEnvLocked: Boolean(process.env.VIPCITY_GATEWAY_MODE?.trim()),
      wifiConfigured: portalStore.isWifiConfigured(),
      policy: state.policy,
      gatewayMode: state.gatewayMode,
      ax3000HardwareRevision: state.ax3000HardwareRevision,
      compatibilityReport: getAx3000CompatibilityReport(state.ax3000HardwareRevision),
      networkConfig: state.networkConfig,
      brandingConfig: state.brandingConfig,
      termsText: state.termsText,
      supportConfig: state.supportConfig,
      realMetrics: {
        activeExternalSessions: activeSessions.length,
        residentCodesCount: vouchers.length,
        failedAttemptsRecorded: failedAttemptsCount,
        redirectArrivalsRecorded: redirectArrivalsCount,
        technicalErrorsCount: state.technicalErrors.length,
      },
      activeSessions,
      vouchers,
      auditLogs: state.auditLogs.slice(0, 80),
      technicalErrors: state.technicalErrors.slice(0, 50),
    });
  });

  // Update Admin Config (Mode, Network, Branding, Terms, Support, Password)
  app.put('/api/admin/config', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const clientIp = getClientIp(req);

    if (typeof body.wifiPassword === 'string' && body.wifiPassword.trim().length > 0) {
      if (portalStore.isWifiEnvManaged()) {
        res.status(400).json({
          error: 'Le mot de passe portail est verrouillé par la variable serveur VIPCITY_WIFI_PASSWORD.',
        });
        return;
      }
      const nextPass = body.wifiPassword.trim();
      if (nextPass.length < 4 || nextPass.length > 128) {
        res.status(400).json({error: 'Le mot de passe doit contenir entre 4 et 128 caractères.'});
        return;
      }
      portalStore.setWifiPasswordHash(hashSecret(nextPass));
    }

    if (
      body.gatewayMode === 'native_tp_link' ||
      body.gatewayMode === 'external_portal' ||
      body.gatewayMode === 'compatibility'
    ) {
      portalStore.setGatewayMode(body.gatewayMode as GatewayMode);
    }

    if (
      body.ax3000HardwareRevision === 'AX53' ||
      body.ax3000HardwareRevision === 'V1' ||
      body.ax3000HardwareRevision === 'V2' ||
      body.ax3000HardwareRevision === 'V2.6' ||
      body.ax3000HardwareRevision === 'PRO'
    ) {
      portalStore.setAx3000HardwareRevision(body.ax3000HardwareRevision as Ax3000Revision);
    }

    if (body.policy && typeof body.policy === 'object') {
      const p = body.policy as Record<string, unknown>;
      const patch: Record<string, unknown> = {};
      if (typeof p.allowRememberDevice === 'boolean') patch.allowRememberDevice = p.allowRememberDevice;
      if (typeof p.enablePasswordMode === 'boolean') patch.enablePasswordMode = p.enablePasswordMode;
      if (typeof p.enableCredentialsMode === 'boolean')
        patch.enableCredentialsMode = p.enableCredentialsMode;
      if (
        typeof p.sessionDurationMinutes === 'number' &&
        p.sessionDurationMinutes >= 5 &&
        p.sessionDurationMinutes <= 10080
      ) {
        patch.sessionDurationMinutes = Math.round(p.sessionDurationMinutes);
      }
      portalStore.updatePolicy(patch);
    }

    if (body.networkConfig && typeof body.networkConfig === 'object') {
      const nc = body.networkConfig as Record<string, unknown>;
      const ssid = sanitizePlainText(nc.ssid, 32);
      const bands = sanitizePlainText(nc.bands, 48);
      const routerModel = sanitizePlainText(nc.routerModel, 64);
      const routerAdminUrl = sanitizeRedirectUrl(nc.routerAdminUrl);
      const authTimeoutLabel = sanitizePlainText(nc.authTimeoutLabel, 32);
      portalStore.updateNetworkConfig({
        ...(ssid ? {ssid} : {}),
        ...(bands ? {bands} : {}),
        ...(routerModel ? {routerModel} : {}),
        ...(routerAdminUrl ? {routerAdminUrl} : {}),
        ...(authTimeoutLabel ? {authTimeoutLabel} : {}),
      });
    }

    if (body.brandingConfig && typeof body.brandingConfig === 'object') {
      const bc = body.brandingConfig as Record<string, unknown>;
      const welcomeTitle = sanitizePlainText(bc.welcomeTitle, 64);
      const welcomeSubtitle = sanitizePlainText(bc.welcomeSubtitle, 96);
      const announcement = sanitizePlainText(bc.announcement, 240);
      portalStore.updateBrandingConfig({
        ...(welcomeTitle ? {welcomeTitle} : {}),
        ...(welcomeSubtitle ? {welcomeSubtitle} : {}),
        ...(announcement !== null ? {announcement} : {}),
      });
    }

    if (typeof body.termsText === 'string') {
      const cleaned = sanitizePlainText(body.termsText, 4000);
      if (cleaned && cleaned.length >= 20) {
        portalStore.setTermsText(cleaned);
      }
    }

    if (body.supportConfig && typeof body.supportConfig === 'object') {
      const sc = body.supportConfig as Record<string, unknown>;
      const managerName = sanitizePlainText(sc.managerName, 48);
      const whatsappNumber = sanitizePlainText(sc.whatsappNumber, 32);
      const whatsappUrl = sanitizeRedirectUrl(sc.whatsappUrl);
      const whatsappPrefill = sanitizePlainText(sc.whatsappPrefill, 240);
      portalStore.updateSupportConfig({
        ...(managerName ? {managerName} : {}),
        ...(whatsappNumber ? {whatsappNumber} : {}),
        ...(whatsappUrl ? {whatsappUrl} : {}),
        ...(whatsappPrefill ? {whatsappPrefill} : {}),
      });
    }

    portalStore.appendAuditLog({
      event: 'config_updated',
      method: 'admin',
      subject: portalStore.getState().supportConfig.managerName,
      clientIp,
      clientMac: null,
      gatewayMode: portalStore.getState().gatewayMode,
      detail: 'Paramètres réseau, accueil, conditions ou support mis à jour.',
    });

    res.json({ok: true});
  });

  // Create Resident Access Code (Admin)
  app.post('/api/admin/vouchers', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const residentId = typeof body.residentId === 'string' ? body.residentId.trim() : '';
    const residentLabel =
      typeof body.residentLabel === 'string' && body.residentLabel.trim()
        ? body.residentLabel.trim().slice(0, 64)
        : residentId;
    const accessCode = typeof body.accessCode === 'string' ? body.accessCode.trim() : '';
    const validHours =
      typeof body.validHours === 'number' && body.validHours > 0 ? body.validHours : 720;

    if (!residentId || residentId.length > 48 || accessCode.length < 4 || accessCode.length > 64) {
      res.status(400).json({
        error: 'Identifiant résident (max 48 car.) et code d’accès (4–64 car.) requis.',
      });
      return;
    }

    const id = crypto.randomUUID();
    const now = Date.now();

    portalStore.addVoucher({
      id,
      residentId,
      residentLabel,
      accessCodeHash: hashSecret(accessCode),
      createdAt: now,
      expiresAt: now + validHours * 60 * 60 * 1000,
      revoked: false,
    });

    portalStore.appendAuditLog({
      event: 'voucher_created',
      method: 'admin',
      subject: residentId,
      clientIp: getClientIp(req),
      clientMac: null,
      gatewayMode: portalStore.getState().gatewayMode,
      detail: `Code d’accès créé pour ${residentLabel}.`,
    });

    res.status(201).json({
      voucher: {
        id,
        residentId,
        residentLabel,
        createdAt: now,
        expiresAt: now + validHours * 60 * 60 * 1000,
      },
    });
  });

  app.delete('/api/admin/vouchers/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '');
    const removed = portalStore.deleteVoucher(id);
    if (!removed) {
      res.status(404).json({error: 'Code résident introuvable.'});
      return;
    }
    portalStore.appendAuditLog({
      event: 'voucher_deleted',
      method: 'admin',
      subject: id,
      clientIp: getClientIp(req),
      clientMac: null,
      gatewayMode: portalStore.getState().gatewayMode,
      detail: 'Code résident supprimé.',
    });
    res.json({ok: true});
  });

  app.post('/api/admin/sessions/:id/revoke', requireAdmin, async (req, res) => {
    const id = String(req.params.id || '');
    const session = portalStore.revokeSession(id);
    if (!session) {
      res.status(404).json({error: 'Session introuvable.'});
      return;
    }
    const adapter = getGatewayAdapter(session.gatewayMode);
    if (adapter.supportsDisconnect) {
      await adapter.deauthorizeClient(session);
    }
    portalStore.appendAuditLog({
      event: 'session_revoked',
      method: 'admin',
      subject: session.subjectLabel,
      clientIp: getClientIp(req),
      clientMac: maskMacAddress(session.clientMac),
      gatewayMode: session.gatewayMode,
      detail: 'Session révoquée par l’administrateur.',
    });
    res.json({ok: true});
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `VIP CITY portal server listening on http://0.0.0.0:${PORT} (mode=${gatewayEnvStatus.mode})`,
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start VIP CITY server:', err);
  process.exit(1);
});

import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function resolvePort(): number {
  const portArgIndex = process.argv.indexOf('--port');
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const parsed = Number(process.argv[portArgIndex + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const portEqArg = process.argv.find((arg) => arg.startsWith('--port='));
  if (portEqArg) {
    const parsed = Number(portEqArg.split('=')[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  if (process.env.NODE_ENV !== 'production') {
    const envPort = Number(process.env.PORT);
    const nginxPort = Number(process.env.NGINX_PORT);
    if (envPort && envPort !== nginxPort && envPort !== 8080) {
      return envPort;
    }
    return Number(process.env.DEFAULT_APP_PORT) || 3000;
  }
  return Number(process.env.PORT) || 3000;
}

function normalizeOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
  } catch {
    // ignore malformed origin entries
  }
  return null;
}

function buildAllowedOrigins(): Set<string> {
  const origins = new Set<string>();
  const candidates = [
    process.env.APP_URL,
    process.env.RENDER_EXTERNAL_URL,
    ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : []),
  ];

  for (const item of candidates) {
    const normalized = normalizeOrigin(item);
    if (normalized) {
      origins.add(normalized);
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }

  return origins;
}

const DATA_DIR = path.resolve(ROOT_DIR, 'server/data');

export const SERVER_CONFIG = {
  rootDir: ROOT_DIR,
  publicDir: path.resolve(ROOT_DIR, 'public'),
  distDir: path.resolve(ROOT_DIR, 'dist'),
  dataDir: DATA_DIR,
  dataFile: path.resolve(DATA_DIR, 'site-content.json'),
  vaultFile: path.resolve(DATA_DIR, 'vault-auth.json'),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: resolvePort(),
  adminKey: (process.env.MRS_ADMIN_KEY || '').trim(),
  appUrl: (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || '').trim(),
  appOrigin: normalizeOrigin(process.env.APP_URL || process.env.RENDER_EXTERNAL_URL),
  allowedOrigins: buildAllowedOrigins(),
  tokenTtlMs: 12 * 60 * 60 * 1000,
  maxAuthFails: 5,
  authLockMs: 15 * 60 * 1000,
  maxClicksPerMin: 45,
} as const;

export function isAllowedCorsOrigin(origin: string | undefined, requestHost?: string): boolean {
  if (!origin) return true;
  const normalized = normalizeOrigin(origin);
  if (!normalized) return false;

  if (SERVER_CONFIG.allowedOrigins.has(normalized)) {
    return true;
  }

  if (requestHost) {
    try {
      const originHost = new URL(normalized).host;
      if (originHost === requestHost) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}

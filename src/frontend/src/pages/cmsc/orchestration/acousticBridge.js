// acousticBridge.js · cliente del puente acústico local (Tramo B)
//
// El bridge acústico (tools/cmsc-data-logger/bridge/server.js) es la ÚNICA vía por la
// que la UI puede ejecutar la ingesta real: recibe el WAV + manifest, invoca el mismo
// motor que el CLI (ingestWav) y devuelve su veredicto. La UI jamás decide
// accepted/quarantine/rejected por su cuenta: solo refleja la respuesta.
//
// Convención de puerto: 127.0.0.1:8766 (BRIDGE_PORT). Local-only.
// CORS: el servidor solo responde a los orígenes de BRIDGE_ORIGIN (por defecto,
// http://localhost:5174 y http://127.0.0.1:5174). La lista de abajo es documentación
// del cliente, NO una configuración: la fuente de verdad es el entorno del bridge.
// El bridge NO se proxifica (Vite solo proxifica /api al backend :8010).

export const BRIDGE_URL = 'http://127.0.0.1:8766';

export const BRIDGE_ALLOWED_ORIGINS = Object.freeze([
  'http://localhost:5174',
  'http://127.0.0.1:5174'
]);

const READ_TIMEOUT_MS = 5000;
const HEALTH_TIMEOUT_MS = 1500;
const INGEST_TIMEOUT_MS = 15000;
// Si el puente no responde, se deja de sondear unos segundos: evita flood de peticiones
// (y de avisos CORS del navegador) sin dejar de detectar su reaparición.
const HEALTH_DOWN_BACKOFF_MS = 5000;

/** Error tipado del puente. `code` distingue caída, CORS y HTTP inesperado. */
export class BridgeError extends Error {
  constructor(code, message, status = null) {
    super(message);
    this.name = 'BridgeError';
    this.code = code;
    this.status = status;
  }
}

async function bridgeFetch(path, { method = 'GET', body, timeoutMs = READ_TIMEOUT_MS } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BRIDGE_URL}${path}`, { method, body, signal: ctrl.signal });
    let data = null;
    try {
      data = await res.json();
    } catch { /* cuerpo no JSON: se conserva el código HTTP */ }

    if (!res.ok) {
      if (res.status === 403) {
        throw new BridgeError(
          'BRIDGE_ORIGIN_REJECTED',
          `origen no permitido por el bridge (permitidos por defecto: ${BRIDGE_ALLOWED_ORIGINS.join(', ')})`,
          res.status
        );
      }
      throw new BridgeError('BRIDGE_HTTP_ERROR', `HTTP ${res.status}`, res.status);
    }
    return data ?? {};
  } catch (e) {
    if (e instanceof BridgeError) throw e;
    const detail = e?.name === 'AbortError' ? 'tiempo de espera agotado' : (e?.message || 'sin respuesta');
    throw new BridgeError('BRIDGE_UNAVAILABLE', `${BRIDGE_URL} no disponible (${detail})`);
  } finally {
    clearTimeout(timer);
  }
}

let healthInFlight = null;
let healthDownUntil = 0;

/**
 * Estado del puente. Nunca lanza: `false` = SIN_PUENTE (servicio caído, CORS rechazado
 * o timeout). Dedupe las peticiones concurrentes de los paneles y aplica backoff tras
 * un fallo para no repetir el aviso CORS del navegador cada 3 s.
 */
export async function bridgeHealth(timeoutMs = HEALTH_TIMEOUT_MS) {
  const now = Date.now();
  if (now < healthDownUntil) return false;
  if (healthInFlight) return healthInFlight;

  healthInFlight = bridgeFetch('/health', { timeoutMs })
    .then((data) => data?.ok !== false)
    .catch(() => false)
    .finally(() => { healthInFlight = null; });

  const up = await healthInFlight;
  healthDownUntil = up ? 0 : Date.now() + HEALTH_DOWN_BACKOFF_MS;
  return up;
}

export function encodeWavPcm16(samples, sampleRate) {
  const n = samples.length;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o, s) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, n * 2, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    o += 2;
  }
  return buf;
}

/**
 * Envía una toma al bridge para ingesta real (o dry-run).
 * @param {ArrayBuffer} wavBytes WAV PCM16 ya codificado (encodeWavPcm16)
 * @param {object} packet manifest de captura (cmsc.acoustic.capture.v1)
 * @returns {Promise<object>} { ok, verdict, sample_id, failed, checks, ... } o error tipado
 */
export async function postIngest(wavBytes, packet, { dryRun = false } = {}) {
  const form = new FormData();
  form.append('wav', new Blob([wavBytes], { type: 'audio/wav' }), 'take.wav');
  form.append('manifest', JSON.stringify(packet));
  if (dryRun) form.append('dry_run', '1');

  try {
    const data = await bridgeFetch('/ingest', {
      method: 'POST',
      body: form,
      timeoutMs: INGEST_TIMEOUT_MS
    });
    return { ok: true, ...data };
  } catch (e) {
    return {
      ok: false,
      error: e?.message || 'bridge no disponible',
      reason: e?.message || '',
      code: e?.code || 'BRIDGE_UNAVAILABLE'
    };
  }
}

/** Conteos reales del dataset (leídos por el bridge desde el disco). */
export async function getStats() {
  return bridgeFetch('/stats');
}

/** Última fila real del CSV de features, leída por el bridge desde el disco. */
export async function getLastFeatures() {
  return bridgeFetch('/features/last');
}

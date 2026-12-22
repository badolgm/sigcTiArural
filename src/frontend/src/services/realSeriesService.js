import { resolveEndpoint } from '../config/endpoints.js';

/**
 * Cliente HTTP del puente MMC ↔ backend para cálculo sobre series reales.
 *
 * Contrato:
 *   GET  /api/v3/cmsc/acoustic-envelopes/            → catálogo C0 REAL-LOCAL
 *   GET  /api/v3/cmsc/acoustic-envelopes/?sample_id=… → una envolvente C0
 *   POST /api/v3/cmsc/real-series-calculus/           → operador fail-closed
 *
 * Vite solo proxifica `/api` al backend (8010). El bridge acústico (8766) NO
 * se expone aquí: sus datos se importan a mano como JSON, sin fetch directo.
 * Toda petición tiene timeout y acepta un AbortSignal externo para que la UI
 * pueda cancelar trabajos obsoletos sin dejar promesas colgadas.
 */

// Misma convención que AuthContext/useRoboticsApi: base absoluta de backend en
// prod (VITE_API_URL) y fallback relativo en dev/proxy para conservar /api/v3/cmsc.
const API_BASE = resolveEndpoint(import.meta.env.VITE_API_URL, '').replace(/\/+$/, '');
const API_ROOT = `${API_BASE}/api/v3/cmsc`;

export const CMSC_ENDPOINTS = Object.freeze({
  catalog: `${API_ROOT}/acoustic-envelopes/`,
  sample: (sampleId) => `${API_ROOT}/acoustic-envelopes/?sample_id=${encodeURIComponent(sampleId)}`,
  calculus: `${API_ROOT}/real-series-calculus/`
});

export const DEFAULT_REQUEST_TIMEOUT_MS = 8000;

const apiError = (message, code) => Object.assign(new Error(message), { code });

const readJsonBody = async (response) => {
  const raw = await response.text();
  if (!raw) return { body: null, raw: '' };
  try {
    return { body: JSON.parse(raw), raw };
  } catch {
    return { body: null, raw };
  }
};

const responseErrorMessage = (body, response, raw) => {
  if (typeof body?.error === 'string' && body.error) return body.error;
  if (typeof body?.detail === 'string' && body.detail) return body.detail;
  if (Array.isArray(body?.detail)) return body.detail.map((d) => d?.msg || d?.message || String(d)).join('; ');
  if (raw && !raw.trim().startsWith('<')) return `backend respondió ${response.status}: ${raw.slice(0, 160)}`;
  return `backend respondió ${response.status}`;
};

const responseErrorCode = (body, response) => {
  if (typeof body?.code === 'string' && body.code) return body.code;
  return `HTTP_${response.status}`;
};

const requestJson = async (url, options = {}, { timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS, signal } = {}) => {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();

  if (signal?.aborted) controller.abort();
  else signal?.addEventListener?.('abort', onExternalAbort, { once: true });

  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        ...(options?.body ? { 'Content-Type': 'application/json' } : {})
      },
      ...options,
      signal: controller.signal
    });

    const { body, raw } = await readJsonBody(response);
    if (!response.ok || body?.ok === false) {
      throw apiError(
        responseErrorMessage(body, response, raw),
        responseErrorCode(body, response)
      );
    }
    if (!body || typeof body !== 'object') {
      throw apiError(`respuesta no JSON del backend (${response.status})`, 'BAD_RESPONSE');
    }
    return body;
  } catch (err) {
    if (controller.signal.aborted) {
      throw apiError(
        signal?.aborted ? 'solicitud cancelada' : `timeout del backend tras ${timeoutMs} ms`,
        signal?.aborted ? 'ABORTED' : 'TIMEOUT'
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener?.('abort', onExternalAbort);
  }
};

export const loadEnvelopeCatalog = (signal) => requestJson(
  CMSC_ENDPOINTS.catalog,
  { method: 'GET' },
  { signal }
);

export const loadEnvelopeSample = (sampleId, signal) => {
  const id = String(sampleId ?? '');
  if (!id) throw apiError('sample_id requerido', 'BAD_SAMPLE_ID');
  return requestJson(CMSC_ENDPOINTS.sample(id), { method: 'GET' }, { signal });
};

export const computeRealSeries = (payload, signal) => requestJson(
  CMSC_ENDPOINTS.calculus,
  { method: 'POST', body: JSON.stringify(payload) },
  { signal }
);

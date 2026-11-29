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
const API_ROOT = '/api/v3/cmsc';

export const CMSC_ENDPOINTS = Object.freeze({
  catalog: `${API_ROOT}/acoustic-envelopes/`,
  sample: (sampleId) => `${API_ROOT}/acoustic-envelopes/?sample_id=${encodeURIComponent(sampleId)}`,
  calculus: `${API_ROOT}/real-series-calculus/`
});

export const DEFAULT_REQUEST_TIMEOUT_MS = 8000;

const apiError = (message, code) => Object.assign(new Error(message), { code });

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

    let body;
    try {
      body = await response.json();
    } catch (err) {
      throw apiError(`respuesta no JSON del backend (${response.status})`, 'BAD_RESPONSE');
    }
    if (!response.ok || body?.ok === false) {
      throw apiError(
        body?.error || `backend respondió ${response.status}`,
        body?.code || `HTTP_${response.status}`
      );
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

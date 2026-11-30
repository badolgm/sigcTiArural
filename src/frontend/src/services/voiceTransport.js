// voiceTransport.js — Paso 3: envoltura ADITIVA del transporte canónico /assist.
//
// NO implementa un fetch propio: delega EXCLUSIVAMENTE en `postVoiceAudio` de
// voiceContext.js (archivo canónico intacto). Añade dos cosas y nada más:
//   1. compone la navegación con el resolvente aditivo (baseline primero, y
//      después la transcripción de la traza para `mentoria`);
//   2. publica la traza en un evento local para el badge de estado.
//
// LÍMITE: el widget flotante baseline sigue llamando al transporte canónico y
// NO se modifica. Este envoltorio está disponible para quien lo adopte; el
// backend todavía no emite el token `mentoria` (soporte fuera de alcance).

import { postVoiceAudio, VOICE_ASSIST_BASE } from './voiceContext.js';
import { resolverNavegacionVoz, VOICE_TRACE_EVENT } from './voiceCommands.js';

export const VOICE_TRANSPORT_VERSION = 'sigct-voice-transport-additive-v1';

const texto = (valor, max = 200, fallback = '') => {
  if (valor === null || valor === undefined) return fallback;
  const limpio = String(valor).trim().slice(0, max);
  return limpio || fallback;
};

/** Descripción de solo lectura del transporte. Sin health check, sin fetch. */
export function describirTransporteVoz({ base = VOICE_ASSIST_BASE, trace } = {}) {
  const conTraza = Boolean(trace && typeof trace === 'object');
  return Object.freeze({
    version: VOICE_TRANSPORT_VERSION,
    estado: conTraza ? 'CON_TRAZA' : 'SIN_PUENTE',
    base: texto(base, 160, 'relativa-al-origen'),
    detalle: conTraza
      ? 'El transporte canónico devolvió traza X-SIGCT-*; se reporta tal cual, sin elevarla.'
      : 'Sin traza verificable en esta sesión: no se declara transporte operativo.',
    llmUsed: trace?.llmUsed === true,
    origen: 'voiceContext.postVoiceAudio',
  });
}

const publicarTraza = (trace) => {
  if (!trace || typeof window === 'undefined' || !window.dispatchEvent) return false;
  try {
    window.dispatchEvent(new CustomEvent(VOICE_TRACE_EVENT, { detail: { ...trace } }));
    return true;
  } catch {
    return false;
  }
};

/**
 * Delega en el transporte canónico y, solo si no hubo navegación baseline,
 * intenta el comando aditivo sobre la transcripción devuelta por el servicio.
 */
export async function postVoiceAudioConResolver({
  audioBlob,
  mimeType,
  context,
  onNavigate,
} = {}) {
  const resultado = await postVoiceAudio({
    audioBlob,
    mimeType,
    context,
    // El baseline gana siempre: re-resolvemos la ruta ya validada por el
    // adaptador canónico y la pasamos tal cual a `onNavigate`.
    onNavigate: (target) => resolverNavegacionVoz({ target, onNavigate }),
  });

  publicarTraza(resultado.trace);

  if (!resultado.navigatedTo && resultado.trace?.transcript) {
    const aditivo = resolverNavegacionVoz({
      transcript: resultado.trace.transcript,
      onNavigate,
    });
    if (aditivo.ruta) {
      return {
        ...resultado,
        navigatedTo: aditivo.ruta,
        origenNavegacion: 'ADITIVO_CLIENTE',
        comandoAdditivo: aditivo.comando,
      };
    }
  }

  return {
    ...resultado,
    origenNavegacion: resultado.navigatedTo ? 'BASELINE_12' : 'SIN_COMANDO',
    comandoAdditivo: null,
  };
}

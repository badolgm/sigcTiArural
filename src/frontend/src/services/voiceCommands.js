// voiceCommands.js — Paso 3: resolución ADITIVA de comandos de voz.
//
// ESTE MODULO NO SUSTITUYE A LOS 12 COMANDOS BASELINE. Los comandos del
// servicio /assist siguen siendo gobernados por el backend y validados por
// `resolveVoiceTarget` de voiceContext.js (archivo canónico intacto). Aquí solo
// se añade un resolvente de cliente para `mentoria`, con prioridad estricta del
// resultado baseline: si el backend propone una ruta, gana siempre.
//
// LÍMITE DE HONESTIDAD: el servicio /assist todavía no emite el token `mentoria`.
// Por tanto esto es NAVEGABILIDAD ADITIVA DE CLIENTE, no soporte de voz en vivo
// por el backend. No se reporta ejecución de inferencia ni LLM propio.

import { resolveVoiceTarget } from './voiceContext.js';

export const VOICE_ADDITIVE_VERSION = 'sigct-voice-commands-additive-v1';
export const VOICE_ADDITIVE_EVENT = 'sigct:voice-additive-command';
export const VOICE_TRACE_EVENT = 'sigct:voice-additive-trace';

/** Único comando añadido. Ruta ya existente en App.jsx (no se crea ruta nueva). */
export const ADDITIVE_VOICE_COMMANDS = Object.freeze({
  mentoria: Object.freeze({
    id: 'mentoria',
    ruta: '/mentoria',
    etiqueta: 'Mentoría Viva por Perfil',
    palabrasClave: Object.freeze([
      'mentoria',
      'mentoria viva',
      'guia de mentoría',
      'guia mentoría',
      'modo mentoría',
      'panel de mentoría',
    ]),
    origen: 'ADITIVO_CLIENTE',
  }),
});

export const ADDITIVE_COMMAND_IDS = Object.freeze(Object.keys(ADDITIVE_VOICE_COMMANDS));

// Prefijos espejo de los aceptados por el backend (VOICE_NAV_PREFIXES), con
// algunos sinónimos locales. No amplían el vocabulario baseline: solo limpian
// la transcripción antes de buscar el comando aditivo.
const PREFIJOS = Object.freeze([
  'ir a ', 'ir al ', 'ir a la ', 'abre ', 'abrir ', 'navegar a ',
  'llevame a ', 'vamos a ', 've a ', 'mostrar ', 'muestra ',
]);

const normalizar = (valor) => String(valor ?? '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[¿?¡!.,;:]/g, ' ')
  .trim();

/**
 * Resuelve SOLO comandos aditivos. Devuelve `null` si el texto pertenece al
 * vocabulario baseline o no contiene `mentoria`: así se evita solaparlos.
 */
export function resolveAdditiveVoiceCommand(texto) {
  const original = normalizar(texto);
  if (!original) return null;

  let limpio = original;
  for (const prefijo of PREFIJOS) {
    if (limpio.startsWith(prefijo)) {
      limpio = limpio.slice(prefijo.length).trim();
      break;
    }
  }
  const tokens = limpio.split(/\s+/).filter(Boolean);
  if (!tokens.includes('mentoria')) return null;

  return Object.freeze({ ...ADDITIVE_VOICE_COMMANDS.mentoria });
}

/**
 * Compone baseline + aditivo sin mutar ninguno. Prioridad: baseline primero.
 * `onNavigate` solo se invoca con rutas existentes y con función de navegación.
 */
export function resolverNavegacionVoz({ target, transcript, onNavigate } = {}) {
  const base = resolveVoiceTarget(target);
  if (base) {
    if (typeof onNavigate === 'function') onNavigate(base);
    return Object.freeze({ ruta: base, origen: 'BASELINE_12', comando: null });
  }

  const aditivo = resolveAdditiveVoiceCommand(transcript || target);
  if (aditivo) {
    if (typeof onNavigate === 'function') onNavigate(aditivo.ruta);
    return Object.freeze({ ruta: aditivo.ruta, origen: 'ADITIVO_CLIENTE', comando: aditivo.id });
  }

  return Object.freeze({ ruta: null, origen: 'SIN_COMANDO', comando: null });
}

/** Publica un comando aditivo en el bus de eventos del cliente (sin /assist). */
export function dispatchAdditiveVoiceCommand(texto) {
  const comando = resolveAdditiveVoiceCommand(texto);
  if (!comando || typeof window === 'undefined' || !window.dispatchEvent) return false;
  try {
    window.dispatchEvent(new CustomEvent(VOICE_ADDITIVE_EVENT, {
      detail: { id: comando.id, ruta: comando.ruta, origen: comando.origen },
    }));
    return true;
  } catch {
    return false;
  }
}

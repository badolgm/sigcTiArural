// voiceProfileContext.js — Paso 3: contexto de voz contextual al perfil.
//
// Aditivo y de solo lectura. Toma la ficha determinista del proyecto y el
// diagnóstico de capacidades y produce un resumen acotado para el badge/estado
// de voz. NO llama a /assist, NO ejecuta inferencia, NO es un LLM y NO eleva
// estados: `llmUsed:false` fijo y sin marcas de tiempo (determinista).

import { ADDITIVE_COMMAND_IDS } from './voiceCommands.js';

export const VOICE_PROFILE_CONTEXT_VERSION = 'sigct-voice-profile-context-v1';

const ESTADOS = new Set([
  'REAL-LOCAL', 'SIM', 'DISENO', 'ROTO', 'HUERFANO', 'REF',
  'NO_DATA', 'SIN_PUENTE', 'LOCAL',
]);

const texto = (valor, max = 120, fallback = '') => {
  if (valor === null || valor === undefined) return fallback;
  const limpio = String(valor).trim().slice(0, max);
  return limpio || fallback;
};

const seguro = (valor) => {
  const candidato = valor === 'REAL' ? 'REAL-LOCAL' : texto(valor, 24);
  return ESTADOS.has(candidato) ? candidato : 'NO_DATA';
};

const freezeDeep = (valor) => {
  if (Array.isArray(valor)) {
    valor.forEach(freezeDeep);
    return Object.freeze(valor);
  }
  if (valor && typeof valor === 'object') {
    Object.values(valor).forEach(freezeDeep);
    return Object.freeze(valor);
  }
  return valor;
};

/** Resumen determinista, sin efectos y sin datos inventados. */
export function buildVoiceProfileContext({ ficha, capacidades = [] } = {}) {
  const f = ficha && typeof ficha === 'object' ? ficha : {};
  const progreso = f.progreso && typeof f.progreso === 'object' ? f.progreso : {};
  const evidencia = f.evidencia && typeof f.evidencia === 'object' ? f.evidencia : {};
  const caps = (Array.isArray(capacidades) ? capacidades : []).map((cap) => Object.freeze({
    id: texto(cap?.id, 48, 'capacidad'),
    estado: seguro(cap?.estado),
  }));

  return freezeDeep({
    version: VOICE_PROFILE_CONTEXT_VERSION,
    analysisKind: 'DETERMINISTIC_LOCAL',
    llmUsed: false,
    perfil: Object.freeze({
      id: texto(f.perfil?.id, 48, 'desconocido'),
      label: texto(f.perfil?.label, 120),
      estado: seguro(f.perfil?.estado),
    }),
    progreso: Object.freeze({
      pasosDeclarados: Number.isFinite(progreso.pasosDeclarados) ? progreso.pasosDeclarados : 0,
      totalPasos: Number.isFinite(progreso.totalPasos) ? progreso.totalPasos : 0,
      porcentaje: Number.isFinite(progreso.porcentaje) ? progreso.porcentaje : 0,
      naturaleza: 'AUTO_DECLARACION_LOCAL',
    }),
    evidencia: Object.freeze({
      estado: seguro(evidencia.estado),
      llmUsed: false,
    }),
    capacidades: caps,
    comandosAdditivos: ADDITIVE_COMMAND_IDS,
    limitaciones: Object.freeze([
      'Contexto determinista del cliente: no invoca /assist ni ningún modelo.',
      'El comando `mentoria` es navegabilidad aditiva de cliente; el backend aún no emite su token.',
      'El progreso del perfil es auto-declaración, no evidencia verificada.',
    ]),
  });
}

// useVoiceStatusMachine.js — Paso 3: máquina de estados de voz ADITIVA.
//
// No modifica el widget S62 ni el adaptador /assist. Solo deriva un estado de
// presentación a partir de señales ya existentes (trace del servicio /assist y
// eventos publicados por el transporte aditivo). Sin fetch, sin inferencia y
// sin elevación: sin traza verificable el estado es SIN_PUENTE.

import { useEffect, useMemo, useState } from 'react';
import { VOICE_ADDITIVE_EVENT, VOICE_TRACE_EVENT } from '../services/voiceCommands.js';

export const VOICE_STATUS_VERSION = 'sigct-voice-status-machine-v1';

export const VOICE_STATUS_META = Object.freeze({
  SIN_PUENTE: Object.freeze({ color: '#F97316', label: 'Sin puente', detalle: 'Sin traza verificable de /assist en esta sesión.' }),
  ESCUCHANDO: Object.freeze({ color: '#00FFFF', label: 'Escuchando', detalle: 'Captura de audio en curso, declarada por el widget.' }),
  PROCESANDO: Object.freeze({ color: '#FFB300', label: 'Procesando', detalle: 'Solicitud /assist en curso, declarada por el widget.' }),
  CON_TRAZA: Object.freeze({ color: '#00FFa0', label: 'Con traza', detalle: 'El servicio devolvió traza X-SIGCT-*; no implica LLM.' }),
  ROTO: Object.freeze({ color: '#FF3131', label: 'Roto', detalle: 'El servicio declaró error en su traza.' }),
});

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

/** Función pura: a igualdad de entradas, igualdad de salida. */
export function deriveVoiceStatus({ isListening = false, isProcessing = false, trace = null } = {}) {
  const t = trace && typeof trace === 'object' ? trace : null;
  let estado;
  if (t && (t.mode === 'ERROR' || t.llmStatus === 'ERROR')) estado = 'ROTO';
  else if (isProcessing === true) estado = 'PROCESANDO';
  else if (isListening === true) estado = 'ESCUCHANDO';
  else if (t) estado = 'CON_TRAZA';
  else estado = 'SIN_PUENTE';

  const meta = VOICE_STATUS_META[estado];
  return freezeDeep({
    version: VOICE_STATUS_VERSION,
    estado,
    etiqueta: meta.label,
    color: meta.color,
    detalle: meta.detalle,
    // llmUsed se LEE de la traza: nunca se reescribe ni se simula.
    llmUsed: t?.llmUsed === true,
    modo: t?.mode || 'SIN_TRAZA',
    navegacion: t?.navigatedTo || null,
    comandosAdditivos: ['mentoria'],
  });
}

/** Hook delgado: une la traza publicada por el transporte aditivo, si la hay. */
export function useVoiceStatusMachine({ isListening, isProcessing, trace } = {}) {
  const [trazaPublicada, setTrazaPublicada] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.addEventListener) return undefined;
    const alRecibir = (event) => {
      const detalle = event?.detail;
      if (detalle && typeof detalle === 'object') setTrazaPublicada(detalle);
    };
    window.addEventListener(VOICE_TRACE_EVENT, alRecibir);
    return () => window.removeEventListener(VOICE_TRACE_EVENT, alRecibir);
  }, []);

  const trazaEfectiva = trace !== undefined ? trace : trazaPublicada;
  return useMemo(
    () => deriveVoiceStatus({ isListening, isProcessing, trace: trazaEfectiva }),
    [isListening, isProcessing, trazaEfectiva],
  );
}

/**
 * Escucha el bus aditivo y navega SOLO si el resolvente devolvió una ruta
 * existente. No intercepta ni modifica los 12 comandos baseline del backend.
 */
export function useAdditiveVoiceNavigation(onNavigate) {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.addEventListener) return undefined;
    const alRecibir = (event) => {
      const ruta = event?.detail?.ruta;
      if (ruta && typeof onNavigate === 'function') onNavigate(ruta);
    };
    window.addEventListener(VOICE_ADDITIVE_EVENT, alRecibir);
    return () => window.removeEventListener(VOICE_ADDITIVE_EVENT, alRecibir);
  }, [onNavigate]);
}

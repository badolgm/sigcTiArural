// mentoriaCapabilities.js — Paso 2: sonda de capacidades de SOLO LECTURA.
//
// REGLA DE HONESTIDAD (invariante del Paso 2):
//   · NO ejecuta fetch, NO publica en ningún store, NO escribe en localStorage,
//     NO toca data/, benchmark/, tools/ ni el registry.
//   · Lee EXCLUSIVAMENTE instantáneas ya existentes: useLabStore (S35, puentes,
//     registry), visionEvidence (canal de evidencia de visión), voiceContext
//     (adaptador /assist) y honesty.js (canon de 7 estados).
//   · NUNCA emite `REAL`: el canon se degrada a `REAL-LOCAL` porque la sonda solo
//     observa el cliente; jamás confirma un sistema productivo.
//   · `NO_DATA` cuando no hay inferencia ejecutada en la sesión; `SIN_PUENTE`
//     cuando no hay transporte verificable (:8766 o backend /assist).
//   · NO reescribe `llmUsed`: solo lo LEE del canal/adaptador y lo reporta tal cual.
//
// Determinista: a igualdad de instantáneas de entrada, igualdad de salida.
// El campo `generatedAt` que buildVoiceContext produce se descarta explícitamente.

import { useMemo } from 'react';
import { useLabStore } from '../stores/useLabStore.js';
import { useVisionEvidence, getVisionEvidence } from '../services/visionEvidence.js';
import {
  VOICE_ASSIST_BASE,
  VOICE_CONTEXT_VERSION,
  buildVoiceContext,
} from '../services/voiceContext.js';
import { HONESTY_STATES, honestyMeta } from '../pages/cmsc/honesty.js';

export const CAPACIDAD_SCHEMA_VERSION = 'mentoria-capabilities-v1';

/** Estados que la sonda puede emitir. `REAL` está deliberadamente AUSENTE. */
export const CAPACIDAD_ESTADOS = Object.freeze([
  'REAL-LOCAL', 'SIM', 'DISENO', 'ROTO', 'HUERFANO', 'REF', 'NO_DATA', 'SIN_PUENTE',
]);

const EMITIBLES = new Set(CAPACIDAD_ESTADOS);
// Convenciones de presentación de la guía de UI, ajenas al canon de 7 estados.
const PRESENTACION = Object.freeze({
  'NO_DATA': { color: '#9CA3AF', label: 'Sin datos', detalle: 'No hay evidencia observable; no se infiere resultado.' },
  'SIN_PUENTE': { color: '#F97316', label: 'Sin puente', detalle: 'Falta transporte verificable; la lectura no se ejecuta.' },
});

/**
 * Normaliza contra el canon: cualquier valor desconocido degrada a NO_DATA y
 * `REAL` se degrada a REAL-LOCAL (nunca se eleva a REAL desde esta sonda).
 */
export function normalizarEstadoCapacidad(valor) {
  if (valor === 'REAL') return 'REAL-LOCAL';
  return EMITIBLES.has(valor) ? valor : 'NO_DATA';
}

/** Color/etiqueta para el chip: canon de honesty.js + 2 convenciones de UI. */
export function metaEstadoCapacidad(estado) {
  if (PRESENTACION[estado]) return PRESENTACION[estado];
  const canon = honestyMeta(estado);
  return { ...canon, detalle: `Estado canónico: ${canon.label}.` };
}

const texto = (valor, fallback = '—') => (
  valor === null || valor === undefined || valor === '' ? fallback : String(valor)
);

/**
 * Diagnóstico determinista por capacidad.
 *
 * @param {object} snapshots  Instantáneas de solo lectura. La función es pura:
 *                            no lee ni escribe stores por su cuenta; el hook las
 *                            obtiene y se las pasa explícitamente.
 * @returns {ReadonlyArray<{capacidad:string, estado:string, fuente:string,
 *                          evidencia:string, accionSugerida:string,
 *                          id:string, ruta:string|null, llmUsed:boolean}>}
 */
export function diagnosticarCapacidades({
  vision,
  signal,
  bridgeStatus,
  signalHuerfano,
  electronicsData,
  voiceAssistBase = VOICE_ASSIST_BASE,
} = {}) {
  const sight = vision || getVisionEvidence();
  const snap = signal || null;
  const bridge = bridgeStatus || null;
  const huerfano = signalHuerfano || null;
  const electronics = electronicsData || null;

  const capacidades = [];

  // 1) Inferencia de visión — la única capacidad con CTA a captura autorizada.
  {
    const inference = sight?.inference || null;
    const executed = inference?.executed === true;
    const crudo = normalizarEstadoCapacidad(sight?.status);
    let estado;
    let evidencia;
    let accionSugerida;

    if (crudo === 'ROTO') {
      estado = 'ROTO';
      evidencia = 'El canal de visión marcó ROTO: no hay resultado utilizable en esta sesión.';
      accionSugerida = 'No reportar resultado; revisar el servicio y repetir la captura autorizada en /ai-predictive.';
    } else if (!executed) {
      estado = 'NO_DATA';
      evidencia = 'Sin inferencia ejecutada en esta sesión (inference_executed !== true). El campo llmUsed del canal se conserva, sin reescribirlo.';
      accionSugerida = 'Ir a /ai-predictive y autorizar una captura; /mentoria no dispara inferencias.';
    } else {
      estado = crudo;
      evidencia = `inference_executed=true · modelo ${texto(inference?.modelStatus)} · ${texto(inference?.sourceMode, 'modo no declarado')} · captura ${texto(sight?.capture?.kind)}.`;
      accionSugerida = 'Conservar origen y hash, contrastar en campo; servir tráfico no promueve M2 sobre M1.';
    }

    capacidades.push({
      id: 'inferencia-vision',
      capacidad: 'Inferencia de visión (IA Predictiva)',
      estado,
      fuente: 'visionEvidence',
      evidencia,
      accionSugerida,
      ruta: (estado === 'NO_DATA' || estado === 'ROTO') ? '/ai-predictive' : null,
      llmUsed: sight?.llmUsed === true,
    });
  }

  // 2) Señal viva S35 publicada por el núcleo MMC en useLabStore.
  {
    const published = snap?.published === true;
    const estado = published ? normalizarEstadoCapacidad(snap?.estado) : 'NO_DATA';
    capacidades.push({
      id: 'senal-s35',
      capacidad: 'Señal viva S35 (MMC)',
      estado,
      fuente: 'useLabStore.mathLiveSignal',
      evidencia: published
        ? `${texto(snap?.sourceLabel, 'S35')} · fs ${texto(snap?.fs)} Hz · ${texto(snap?.sampleCount)} muestras · rms ${texto(snap?.rms)}.`
        : 'S35 no publicada por el núcleo MMC en esta sesión (published=false): el snapshot por defecto es un escenario SIM, no evidencia.',
      accionSugerida: published
        ? 'Citar la señal con estado y procedencia; no elevar a REAL.'
        : 'Publicar una señal desde /dashboard-cmsc antes de citarla como vivo.',
      ruta: null,
      llmUsed: false,
    });
  }

  // 3) Simuladores de laboratorio: operan, pero son SIM por definición.
  {
    const active = electronics?.active === true;
    capacidades.push({
      id: 'simulacion-laboratorio',
      capacidad: 'Simulación de laboratorio (SPICE / Pyodide)',
      estado: active ? 'SIM' : 'NO_DATA',
      fuente: 'useLabStore.electronicsData',
      evidencia: active
        ? 'Hay resultados de simulación en el store; describen un modelo, no telemetría de campo.'
        : 'Sin resultados de simulación publicados en esta sesión.',
      accionSugerida: active
        ? 'Reportar como SIM; nunca como medición real ni como evidencia productiva.'
        : 'Si necesitas experimentar, usar el laboratorio correspondiente; /mentoria solo diagnostica.',
      ruta: null,
      llmUsed: false,
    });
  }

  // 4) Puente acústico :8766. `bridgeStatus.connected` es un valor heredado y
  //    HUERFANO en el registry: sin sonda de salud aquí, NO se declara operativo.
  {
    const declarado = bridge?.connected === true;
    capacidades.push({
      id: 'puente-acustico',
      capacidad: 'Puente acústico local (:8766)',
      estado: 'SIN_PUENTE',
      fuente: 'useLabStore.bridgeStatus + signalRegistry.huerfano',
      evidencia: `bridgeStatus.connected=${declarado} es un valor heredado; el registry etiqueta BRIDGE como ${texto(huerfano?.estado, 'HUERFANO')} (${texto(huerfano?.nota, 'sin conexión al ecosistema')}). Sin verificación de transporte en /mentoria.`,
      accionSugerida: 'Verificar el puente desde su propio panel; no declarar ingesta acústica desde aquí.',
      ruta: null,
      llmUsed: false,
    });
  }

  // 5) Voz /assist: se lee el contrato, sin enviar audio ni consultar health.
  {
    const base = String(voiceAssistBase ?? '').trim();
    const ctx = buildVoiceContext({ signal: snap, vision: sight });
    // `generatedAt` se descarta: la salida debe ser determinista.
    capacidades.push({
      id: 'asistente-voz',
      capacidad: 'Asistente de voz (/assist)',
      estado: 'SIN_PUENTE',
      fuente: 'voiceContext',
      evidencia: `${texto(ctx.version, VOICE_CONTEXT_VERSION)} · base ${base || 'relativa al origen'} · resumen llmUsed=${ctx.llmUsed} (leído, no reescrito) · estado visión ${texto(ctx.vision?.status)}. Sin traza de sesión ni transporte verificado en /mentoria.`,
      accionSugerida: 'Probar el widget flotante de voz; /mentoria solo lee el contrato y no envía audio.',
      ruta: null,
      llmUsed: ctx.llmUsed === true,
    });
  }

  return Object.freeze(capacidades.map((item) => Object.freeze(item)));
}

/**
 * Hook delgado: obtiene las instantáneas con los hooks YA EXISTENTES y aplica
 * la función pura. No introduce un nuevo canal de datos ni un fetch propio.
 */
export function useMentoriaCapabilities() {
  const signal = useLabStore((s) => s.mathLiveSignal);
  const bridgeStatus = useLabStore((s) => s.bridgeStatus);
  const signalHuerfano = useLabStore((s) => s.signalRegistry?.huerfano);
  const electronicsData = useLabStore((s) => s.electronicsData);
  const vision = useVisionEvidence();

  return useMemo(
    () => diagnosticarCapacidades({
      vision,
      signal,
      bridgeStatus,
      signalHuerfano,
      electronicsData,
      voiceAssistBase: VOICE_ASSIST_BASE,
    }),
    [vision, signal, bridgeStatus, signalHuerfano, electronicsData],
  );
}

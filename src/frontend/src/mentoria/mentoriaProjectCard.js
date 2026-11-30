// mentoriaProjectCard.js — Paso 3: ficha estructurada del proyecto productivo.
//
// REGLA DE HONESTIDAD (invariante del Paso 3):
//   · MODULO PURO Y DETERMINISTA. Sin fetch, sin inferencia, sin publicar en
//     stores, sin localStorage y sin escritura alguna.
//   · `llmUsed: false` FIJO: la ficha la genera un motor de reglas local, nunca
//     un modelo de lenguaje. No reescribe el `llmUsed` leído de las capacidades.
//   · NO fabrica evidencia: el estado de evidencia se deriva del diagnóstico de
//     capacidades (Paso 2) con agregación conservadora y NUNCA emite `REAL`.
//   · El checklist es AUTO-DECLARACION LOCAL del usuario: se reporta por separado
//     del estado del sistema y jamás lo eleva.
//
// Entradas: perfil (catálogo declarativo), checklist persistido (Paso 1),
// lecturas (docIds verificados del registry) y capacidades (Paso 2, solo lectura).

import { useMemo } from 'react';
import { getPerfil, getRutaGuiada } from './mentoriaCatalog.js';
import {
  claveChecklist,
  PERFIL_INICIAL_ID,
  PROGRESS_SCHEMA_VERSION,
} from './mentoriaProgress.js';
import { useMentoriaCapabilities } from './mentoriaCapabilities.js';

export const PROJECT_CARD_SCHEMA_VERSION = 'mentoria-project-card-v1';
export const PROJECT_CARD_ORIGEN = 'MOTOR_DETERMINISTA_LOCAL';

// Orden de conservadurismo: el primer estado presente gana. `REAL` NO aparece.
const PRIORIDAD_EVIDENCIA = Object.freeze([
  'ROTO',
  'NO_DATA',
  'SIN_PUENTE',
  'DISENO',
  'HUERFANO',
  'REF',
  'SIM',
  'REAL-LOCAL',
]);
const ESTADOS_ADMITIDOS = new Set([
  ...PRIORIDAD_EVIDENCIA,
  'LOCAL', // vocabulario del adaptador /assist, nunca elevado aquí
]);
const ESTADOS_SIN_DATO = new Set(['NO_DATA', 'SIN_PUENTE', 'ROTO', 'DISENO', 'HUERFANO']);

const texto = (valor, max = 220, fallback = '') => {
  if (valor === null || valor === undefined) return fallback;
  const limpio = String(valor).trim().slice(0, max);
  return limpio || fallback;
};

const estadoSeguro = (valor) => {
  const candidato = valor === 'REAL' ? 'REAL-LOCAL' : texto(valor, 24);
  return ESTADOS_ADMITIDOS.has(candidato) ? candidato : 'NO_DATA';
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

/**
 * Deriva el estado de evidencia de forma conservadora. Nunca devuelve `REAL`.
 * Exportado para poder verificarlo de forma aislada.
 */
export function estadoEvidenciaDe(capacidades = []) {
  const estados = (Array.isArray(capacidades) ? capacidades : [])
    .map((cap) => estadoSeguro(cap?.estado));
  for (const candidato of PRIORIDAD_EVIDENCIA) {
    if (estados.includes(candidato)) return candidato;
  }
  return 'NO_DATA';
}

/**
 * Genera la ficha del proyecto productivo. Función pura: a igualdad de entradas,
 * igualdad de salida (sin timestamps, sin random, sin efectos).
 *
 * @param {object}  args
 * @param {string}  args.perfilId       Perfil activo del catálogo.
 * @param {object}  args.checklist      Mapa `${perfilId}:${pasoId}` -> ids marcados.
 * @param {Array}   args.capacidades    Diagnóstico de solo lectura del Paso 2.
 * @param {number}  args.progressSchema Versión del esquema de progreso declarado.
 */
export function generarFichaProyecto({
  perfilId,
  checklist,
  capacidades = [],
  progressSchema = PROGRESS_SCHEMA_VERSION,
} = {}) {
  const perfil = getPerfil(perfilId) || getPerfil(PERFIL_INICIAL_ID);
  const pid = perfil.id;
  const pasos = getRutaGuiada(pid);
  const sc = checklist && typeof checklist === 'object' && !Array.isArray(checklist)
    ? checklist
    : {};

  const cadena = pasos.map((paso) => {
    const items = Array.isArray(paso.checklist) ? paso.checklist : [];
    const idsValidos = new Set(items.map((item) => item.id));
    const crudos = sc[claveChecklist(pid, paso.id)];
    const marcados = Array.isArray(crudos) ? crudos : [];
    const aceptados = [...new Set(marcados.filter((id) => typeof id === 'string' && idsValidos.has(id)))];
    return {
      id: paso.id,
      titulo: paso.titulo,
      descripcion: paso.descripcion,
      itemsCompletados: aceptados.length,
      totalItems: items.length,
      declarado: items.length > 0 && aceptados.length === items.length,
      salida: texto(paso.criterioSalida, 240),
    };
  });

  const pasosDeclarados = cadena.filter((paso) => paso.declarado).length;
  const totalItems = cadena.reduce((sum, paso) => sum + paso.totalItems, 0);
  const itemsMarcados = cadena.reduce((sum, paso) => sum + paso.itemsCompletados, 0);
  const porcentaje = totalItems ? Math.round((itemsMarcados * 100) / totalItems) : 0;

  const vistos = new Set();
  const lecturas = [];
  for (const paso of pasos) {
    for (const lectura of paso.lecturas || []) {
      if (!lectura?.docId || vistos.has(lectura.docId)) continue;
      vistos.add(lectura.docId);
      lecturas.push({
        docId: lectura.docId,
        titulo: texto(lectura.titulo, 120),
        href: lectura.href,
      });
    }
  }

  const caps = (Array.isArray(capacidades) ? capacidades : []).map((cap) => ({
    id: texto(cap?.id, 48, 'capacidad'),
    estado: estadoSeguro(cap?.estado),
    fuente: texto(cap?.fuente, 80, 'desconocida'),
  }));
  const estadoEvidencia = estadoEvidenciaDe(caps);

  const pendientes = [];
  for (const cap of Array.isArray(capacidades) ? capacidades : []) {
    const estado = estadoSeguro(cap?.estado);
    if (!ESTADOS_SIN_DATO.has(estado)) continue;
    pendientes.push({
      id: texto(cap?.id, 48, 'capacidad'),
      estado,
      accionSugerida: texto(cap?.accionSugerida, 260, 'Sin acción sugerida declarada.'),
    });
  }
  if (perfil.notaGobernanza) {
    pendientes.push({
      id: 'gobernanza-perfil',
      estado: 'DISENO',
      accionSugerida: texto(perfil.notaGobernanza, 320),
    });
  }

  const ficha = {
    schemaVersion: PROJECT_CARD_SCHEMA_VERSION,
    generadoPor: PROJECT_CARD_ORIGEN,
    llmUsed: false,
    perfil: {
      id: pid,
      label: texto(perfil.label, 120),
      estado: estadoSeguro(perfil.estado),
    },
    progreso: {
      pasosDeclarados,
      totalPasos: cadena.length,
      itemsMarcados,
      totalItems,
      porcentaje,
      naturaleza: 'AUTO_DECLARACION_LOCAL',
      progressSchema,
    },
    cadena,
    lecturas,
    capacidades: caps,
    evidencia: {
      estado: estadoEvidencia,
      detalle: `Derivado de ${caps.length} capacidades por agregación conservadora. Sin inferencia nueva, sin evidencia fabricada y sin elevación a REAL.`,
      llmUsed: false,
    },
    pendientes,
    cta: ESTADOS_SIN_DATO.has(estadoEvidencia)
      ? {
        etiqueta: 'Captura autorizada en IA Predictiva',
        ruta: '/ai-predictive',
        motivo: 'La ficha solo describe; no dispara captura ni inferencia.',
      }
      : null,
    limitaciones: Object.freeze([
      'El checklist es auto-declaración del navegador, no verificación del sistema.',
      'El estado de evidencia proviene del diagnóstico de solo lectura del Paso 2.',
      'Ninguna lectura del Knowledge Hub eleva por sí sola el estado de un artefacto.',
      'Esta ficha no publica evidencia, no ejecuta /assist y no invoca ningún modelo.',
    ]),
  };

  return freezeDeep(ficha);
}

/** Hook delgado: obtiene el diagnóstico existente y aplica el generador puro. */
export function useMentoriaProjectCard({ perfilId, checklist } = {}) {
  const capacidades = useMentoriaCapabilities();
  return useMemo(
    () => generarFichaProyecto({ perfilId, checklist, capacidades }),
    [perfilId, checklist, capacidades],
  );
}

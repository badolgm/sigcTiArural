// mentoriaProgress.js — Persistencia versionada de la UI de /mentoria (Paso 1).
//
// REGLA DE HONESTIDAD: este modulo guarda SOLO navegacion y auto-declaracion del
// usuario (perfil, paso activo, items marcados). NUNCA cambia el estado real de
// un artefacto (REAL-LOCAL / SIM / DISENO / NO_DATA / SIN_PUENTE) ni afirma que
// un item marcado haya sido verificado por el sistema. La verificacion real
// contra stores vivos se reserva al Paso 2.
//
// Fail-closed: version desconocida, JSON invalido o localStorage no disponible
// => estado por defecto. Sin excepciones hacia la UI.

import { useCallback, useEffect, useState } from 'react';
import { PERFIL_IDS, RUTA_PASOS } from './mentoriaCatalog.js';

export const PROGRESS_STORAGE_KEY = 'sigct-mentoria-progress';
export const PROGRESS_SCHEMA_VERSION = 1;

const PASO_IDS = RUTA_PASOS.map((paso) => paso.id);
// Perfil inicial alineado al canon: "el selector arranca en General / sin login";
// Agricultor es objetivo futuro GATED y ya no se auto-declarara REAL-LOCAL.
export const PERFIL_INICIAL_ID = 'estudiante-aprendiz';

const estadoVacio = () => ({
  version: PROGRESS_SCHEMA_VERSION,
  perfilId: PERFIL_INICIAL_ID,
  pasoActivo: 0,
  // clave: `${perfilId}:${pasoId}` -> array de ids de items marcados
  checklist: {},
});

function sanificar(raw) {
  const base = estadoVacio();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  if (raw.version !== PROGRESS_SCHEMA_VERSION) return base;

  const perfilId = PERFIL_IDS.includes(raw.perfilId) ? raw.perfilId : base.perfilId;
  const pasoActivo = Number.isInteger(raw.pasoActivo)
    ? Math.min(Math.max(raw.pasoActivo, 0), PASO_IDS.length - 1)
    : base.pasoActivo;

  const checklist = {};
  if (raw.checklist && typeof raw.checklist === 'object' && !Array.isArray(raw.checklist)) {
    for (const [clave, valor] of Object.entries(raw.checklist)) {
      const [pid, sid] = String(clave).split(':');
      if (!PERFIL_IDS.includes(pid) || !PASO_IDS.includes(sid)) continue;
      if (!Array.isArray(valor)) continue;
      checklist[clave] = valor.filter((item) => typeof item === 'string');
    }
  }
  return { version: PROGRESS_SCHEMA_VERSION, perfilId, pasoActivo, checklist };
}

export function loadProgress() {
  if (typeof window === 'undefined' || !window.localStorage) return estadoVacio();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    return raw ? sanificar(JSON.parse(raw)) : estadoVacio();
  } catch {
    return estadoVacio();
  }
}

export function saveProgress(state) {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function claveChecklist(perfilId, pasoId) {
  return `${perfilId}:${pasoId}`;
}

/** Hook: estado persistido + acciones puras. Persiste en cada cambio (best-effort). */
export function useMentoriaProgress() {
  const [state, setState] = useState(loadProgress);

  useEffect(() => {
    saveProgress(state);
  }, [state]);

  const setPerfil = useCallback((perfilId) => {
    if (!PERFIL_IDS.includes(perfilId)) return;
    setState((prev) => ({ ...prev, perfilId, pasoActivo: 0 }));
  }, []);

  const setPaso = useCallback((pasoActivo) => {
    setState((prev) => ({ ...prev, pasoActivo }));
  }, []);

  const toggleCheck = useCallback((perfilId, pasoId, itemId) => {
    const clave = claveChecklist(perfilId, pasoId);
    setState((prev) => {
      const actuales = prev.checklist[clave] || [];
      const siguientes = actuales.includes(itemId)
        ? actuales.filter((id) => id !== itemId)
        : [...actuales, itemId];
      return { ...prev, checklist: { ...prev.checklist, [clave]: siguientes } };
    });
  }, []);

  const reset = useCallback(() => setState(estadoVacio()), []);

  return { state, setPerfil, setPaso, toggleCheck, reset };
}

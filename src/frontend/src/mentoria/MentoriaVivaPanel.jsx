// MentoriaVivaPanel.jsx — Paso 3 (Subpaso 2B + persistente + sonda + ficha de proyecto)
//
// Panel modular y no invasivo de Mentoría Viva por Perfil.
// Solo LEE del catalogo de dominio (mentoriaCatalog.js): no escribe en el registry,
// no modifica los 5 archivos protegidos del corte A+B y no eleva estados.
// Los enlaces a recursos/lecturas usan rutas ya existentes en App.jsx / registry.
//
// Paso 1 corrige tres defectos estructurales:
//   1. el recurso `edge` ya no se descarta en silencio (definido en REC);
//   2. el encabezado del paso es el unico elemento button; los enlaces viven
//      en un contenedor div hermano, evitando Links anidados en botones (HTML invalido);
//   3. perfil/paso se persisten con esquema versionado y hay checklist por paso.
// El perfil inicial ya no es `agricultor-emprendedor` con `REAL-LOCAL`: el canon
// lo declara objetivo futuro GATED, por lo que se arranca en un perfil neutro.

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ESTADO_META,
  PERFILES,
  getRutaGuiada,
} from './mentoriaCatalog.js';
import {
  PROGRESS_SCHEMA_VERSION,
  claveChecklist,
  useMentoriaProgress,
} from './mentoriaProgress.js';
import {
  CAPACIDAD_SCHEMA_VERSION,
  metaEstadoCapacidad,
  useMentoriaCapabilities,
} from './mentoriaCapabilities.js';
import {
  PROJECT_CARD_SCHEMA_VERSION,
  useMentoriaProjectCard,
} from './mentoriaProjectCard.js';

const NEON = {
  primary: '#00FFFF',
  secondary: '#39FF14',
  dark: '#0a0a0a',
};

/** Chip de estado honesto. Sin `href` se renderiza como texto, nunca como enlace roto. */
const EstadoChip = ({ estado }) => {
  const meta = ESTADO_META[estado] || { color: '#9CA3AF', label: estado, detalle: '' };
  return (
    <span
      title={meta.detalle}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
      style={{ color: meta.color, borderColor: `${meta.color}66`, backgroundColor: `${meta.color}14` }}
    >
      <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  );
};

/** Enlace interno o etiqueta inerte segun el recurso tenga ruta real. */
const RecursoItem = ({ item }) => {
  const inner = (
    <>
      <span aria-hidden="true">{item.href ? '🔗' : '•'}</span>
      <span>{item.etiqueta}</span>
      <EstadoChip estado={item.estado} />
    </>
  );
  if (!item.href) {
    return (
      <span className="inline-flex items-center gap-2 px-2 py-1 rounded border border-gray-800 text-[11px] text-gray-400">
        {inner}
      </span>
    );
  }
  return (
    <Link
      to={item.href}
      className="inline-flex items-center gap-2 px-2 py-1 rounded border border-gray-700 text-[11px] text-gray-200 hover:bg-gray-800 transition-colors"
    >
      {inner}
    </Link>
  );
};

/** Lectura recomendada: siempre apunta a un docId verificado en el registry. */
const LecturaItem = ({ item }) => (
  <Link
    to={item.href}
    className="inline-flex items-center gap-2 px-2 py-1 rounded border border-gray-700 text-[11px] text-gray-200 hover:bg-gray-800 transition-colors"
  >
    <span aria-hidden="true">📄</span>
    <span>{item.titulo}</span>
    <span className="text-[9px] font-mono text-gray-500">{item.docId}</span>
  </Link>
);

/**
 * Diagnóstico de capacidades (Paso 2). Solo LEE instantáneas existentes mediante
 * `useMentoriaCapabilities`: sin fetch propio, sin publicar en stores, sin elevar
 * a REAL y sin reescribir `llmUsed`. La única acción posible es navegar a
 * /ai-predictive para captura autorizada; desde aquí NO se dispara inferencia.
 */
const DiagnosticoCapacidades = () => {
  const capacidades = useMentoriaCapabilities();
  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 bg-opacity-40 p-3 space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold">
            Diagnóstico de capacidades · solo lectura
          </p>
          <p className="mt-0.5 text-[10px] text-gray-500">
            {capacidades.length} capacidades · esquema {CAPACIDAD_SCHEMA_VERSION} · sin fetch propio ni elevación a REAL
          </p>
        </div>
        <span className="text-[9px] font-mono text-gray-600">useLabStore · visionEvidence · voiceContext · honesty</span>
      </div>
      <ul className="grid grid-cols-1 xl:grid-cols-2 gap-2">
        {capacidades.map((cap) => {
          const meta = metaEstadoCapacidad(cap.estado);
          return (
            <li key={cap.id} className="rounded border border-gray-800 bg-gray-950/40 p-2.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-gray-100">{cap.capacidad}</span>
                <span
                  title={meta.detalle}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                  style={{ color: meta.color, borderColor: `${meta.color}66`, backgroundColor: `${meta.color}14` }}
                >
                  <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                  {meta.label}
                </span>
              </div>
              <p className="text-[10px] font-mono text-gray-500">fuente: {cap.fuente}</p>
              <p className="text-[11px] text-gray-300 leading-relaxed">{cap.evidencia}</p>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                <span className="font-semibold text-gray-200">Sugerencia:</span> {cap.accionSugerida}
              </p>
              {cap.ruta && (
                <Link
                  to={cap.ruta}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-cyan-700 text-[10px] text-cyan-300 hover:bg-cyan-950/40 transition-colors"
                >
                  🔗 Ir a captura autorizada · /ai-predictive
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-[9px] text-gray-500 leading-relaxed">
        Los estados son una lectura determinista del momento: NO_DATA significa que no hay inferencia ejecutada en la
        sesión; SIN_PUENTE, que no hay transporte verificado. Marcar items del checklist nunca cambia estos estados.
      </p>
    </div>
  );
};

/**
 * Ficha del proyecto productivo (Paso 3). Motor determinista y local: lee el
 * perfil, la auto-declaración del checklist, las lecturas del registry y el
 * diagnóstico de capacidades. `llmUsed:false`, sin fetch y sin inferencia.
 * El progreso declarado y el estado de evidencia se muestran en carriles separados.
 */
const FichaProyecto = ({ perfilId, checklist }) => {
  const ficha = useMentoriaProjectCard({ perfilId, checklist });
  return (
    <div className="rounded-lg border border-cyan-900/60 bg-gray-900 bg-opacity-40 p-3 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold">
            Ficha del proyecto productivo · motor determinista
          </p>
          <p className="mt-0.5 text-[10px] text-gray-500">
            esquema {PROJECT_CARD_SCHEMA_VERSION} · {ficha.generadoPor} · llmUsed={String(ficha.llmUsed)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-500">Progreso declarado</span>
          <EstadoChip estado={ficha.evidencia.estado} />
        </div>
      </div>

      <div>
        <div className="flex justify-between text-[10px] text-gray-400 mb-1">
          <span>{ficha.progreso.pasosDeclarados}/{ficha.progreso.totalPasos} pasos · auto-declaración local</span>
          <span className="font-mono">{ficha.progreso.itemsMarcados}/{ficha.progreso.totalItems} · {ficha.progreso.porcentaje}%</span>
        </div>
        <div className="h-1.5 w-full rounded bg-gray-800 overflow-hidden">
          <div className="h-full bg-cyan-500" style={{ width: `${ficha.progreso.porcentaje}%` }} />
        </div>
      </div>

      <ol className="grid grid-cols-1 xl:grid-cols-4 gap-2">
        {ficha.cadena.map((paso, i) => (
          <li key={paso.id} className="rounded border border-gray-800 bg-gray-950/40 p-2.5 space-y-1">
            <p className="text-[10px] font-mono text-gray-500">0{i + 1} · {paso.id}</p>
            <p className="text-xs font-semibold text-gray-100">{paso.titulo}</p>
            <p className="text-[10px] font-mono text-gray-400">
              {paso.itemsCompletados}/{paso.totalItems} · {paso.declarado ? 'declarado' : 'pendiente'}
            </p>
            <p className="text-[10px] text-gray-400 leading-relaxed">{paso.salida}</p>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">Lecturas del registry</p>
          <div className="flex flex-wrap gap-1.5">
            {ficha.lecturas.map((l) => (
              <Link
                key={l.docId}
                to={l.href}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-gray-700 text-[10px] text-gray-300 hover:bg-gray-800 transition-colors"
              >
                📄 {l.titulo} <span className="font-mono text-gray-600">{l.docId}</span>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">Pendiente / bajo gate</p>
          <ul className="space-y-1">
            {ficha.pendientes.map((p) => (
              <li key={p.id} className="text-[10px] text-gray-400 leading-relaxed">
                <span className="font-mono text-amber-300">{p.id} · {p.estado}</span> — {p.accionSugerida}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded border border-gray-800 bg-gray-950/40 p-2.5">
        <p className="text-[10px] text-gray-300">{ficha.evidencia.detalle}</p>
        {ficha.cta && (
          <Link
            to={ficha.cta.ruta}
            className="inline-flex items-center gap-1.5 mt-2 px-2 py-1 rounded border border-cyan-700 text-[10px] text-cyan-300 hover:bg-cyan-950/40 transition-colors"
          >
            🔗 {ficha.cta.etiqueta} · {ficha.cta.ruta}
          </Link>
        )}
        <p className="mt-2 text-[9px] text-gray-500 leading-relaxed">
          {ficha.limitaciones.map((limitacion) => `· ${limitacion}`).join(' ')}
        </p>
      </div>
    </div>
  );
};

/**
 * Checklist interactivo. Marcar es AUTO-DECLARACION LOCAL del usuario, no una
 * verificacion del sistema: no eleva estados ni valida evidencia. La sonda de
 * capacidades (Paso 2) es la única que contrasta con stores vivos, y tampoco eleva.
 */
const PasoChecklist = ({ paso, perfilId, marcados, onToggle }) => {
  const items = paso.checklist || [];
  const completados = items.filter((item) => marcados.includes(item.id)).length;
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1">
        <p className="text-[10px] uppercase tracking-widest text-cyan-500 font-bold">Checklist · auto-declaración</p>
        <span className="text-[10px] font-mono text-gray-500">{completados}/{items.length}</span>
      </div>
      <ul className="space-y-1">
        {items.map((item) => {
          const inputId = `mentoria-check-${perfilId}-${paso.id}-${item.id}`;
          return (
            <li key={item.id}>
              <label htmlFor={inputId} className="flex items-start gap-2 text-[11px] text-gray-300 cursor-pointer">
                <input
                  id={inputId}
                  type="checkbox"
                  checked={marcados.includes(item.id)}
                  onChange={() => onToggle(perfilId, paso.id, item.id)}
                  className="mt-0.5 accent-cyan-400"
                />
                <span>{item.texto}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className="mt-1 text-[9px] text-gray-500 leading-relaxed">
        Guardado local v{PROGRESS_SCHEMA_VERSION}. Marcar no cambia el estado del sistema ni valida evidencia.
      </p>
    </div>
  );
};

/**
 * Tarjeta de paso. El unico elemento interactivo de seleccion es el encabezado
 * (button); el detalle expandido es un contenedor div hermano, por lo que los
 * enlaces de recursos y lecturas ya no estan anidados dentro de un boton.
 */
const PasoCard = ({ paso, indice, activo, onSelect, perfilId, marcados, onToggleCheck }) => {
  const tieneDato = !['NO_DATA', 'SIN_PUENTE', 'DISENO'].includes(paso.estado);
  return (
    <div
      className={`rounded-lg border transition-all duration-300 ${
        activo ? 'bg-gray-800' : 'bg-gray-900 bg-opacity-50 hover:bg-gray-800/60'
      }`}
      style={activo
        ? { borderColor: NEON.primary, boxShadow: `0 0 10px -3px ${NEON.primary}` }
        : { borderColor: '#374151' }}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-expanded={activo}
        className="text-left w-full p-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-white">
            <span className="text-base">{paso.icono}</span>
            <span className="text-[10px] font-mono text-gray-500">0{indice + 1}</span>
            {paso.titulo}
          </span>
          <EstadoChip estado={paso.estado} />
        </div>
        <p className="mt-1 text-[11px] text-gray-400">{paso.descripcion}</p>
      </button>

      {activo && (
        <div className="px-3 pb-3 space-y-3 border-t border-gray-700 pt-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold mb-1">Objetivo</p>
            <p className="text-xs text-gray-200">{paso.objetivo}</p>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-[11px] text-gray-300">
            {paso.acciones.map((accion) => <li key={accion}>{accion}</li>)}
          </ul>
          <p className="text-[11px] text-gray-400">
            <span className="font-semibold text-gray-200">Salida:</span> {paso.criterioSalida}
          </p>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">Nota de estado</p>
            <p className={`text-[11px] ${tieneDato ? 'text-gray-300' : 'text-amber-300'}`}>{paso.nota}</p>
          </div>
          <PasoChecklist
            paso={paso}
            perfilId={perfilId}
            marcados={marcados}
            onToggle={onToggleCheck}
          />
          <div>
            <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">Hardware / recursos</p>
            <div className="flex flex-wrap gap-1.5">
              {paso.recursos.length
                ? paso.recursos.map((r) => <RecursoItem key={r.etiqueta} item={r} />)
                : <span className="text-[11px] text-gray-500">Sin recursos declarados.</span>}
            </div>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">Lecturas recomendadas</p>
            <div className="flex flex-wrap gap-1.5">
              {paso.lecturas.map((l) => <LecturaItem key={l.docId} item={l} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MentoriaVivaPanel = () => {
  const { state, setPerfil, setPaso, toggleCheck, reset } = useMentoriaProgress();

  const perfil = useMemo(
    () => PERFILES.find((p) => p.id === state.perfilId) || PERFILES[0],
    [state.perfilId],
  );
  const pasos = useMemo(() => getRutaGuiada(perfil.id), [perfil.id]);
  const marcadosPorPaso = useMemo(() => {
    const mapa = {};
    for (const paso of pasos) {
      mapa[paso.id] = state.checklist[claveChecklist(perfil.id, paso.id)] || [];
    }
    return mapa;
  }, [pasos, state.checklist, perfil.id]);

  return (
    <section className="space-y-6">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-wide" style={{ color: NEON.primary }}>
            🧭 Mentoría Viva por Perfil
          </h1>
          <EstadoChip estado={perfil.estado} />
        </div>
        <p className="mt-2 text-sm text-gray-300 max-w-3xl">{perfil.preguntaInicial}</p>
        {perfil.notaGobernanza && (
          <p className="mt-1 text-[11px] text-amber-300 max-w-3xl" role="note">
            ⛔ {perfil.notaGobernanza}
          </p>
        )}
        <p className="mt-1 text-[11px] text-gray-500">
          Etiquetas de guía de UI (subconjunto de 5 estados). No sustituyen al canon de 7 estados del ecosistema.
        </p>
      </header>

      {/* Paso 2: sonda de capacidades de solo lectura (sin inferencia desde /mentoria) */}
      <DiagnosticoCapacidades />

      {/* Paso 3: ficha determinista del proyecto productivo (sin inferencia ni LLM) */}
      <FichaProyecto perfilId={perfil.id} checklist={state.checklist} />

      {/* Selector de perfil */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">Elige tu perfil</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
          {PERFILES.map((p) => {
            const activo = p.id === perfil.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPerfil(p.id)}
                aria-pressed={activo}
                className={`text-left p-3 rounded-lg border transition-all duration-300 ${
                  activo ? 'bg-gray-800' : 'bg-gray-900 bg-opacity-50 hover:bg-gray-800/60'
                }`}
                style={activo
                  ? { borderColor: NEON.secondary, boxShadow: `0 0 10px -3px ${NEON.secondary}` }
                  : { borderColor: '#374151' }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg">{p.icono}</span>
                  <span className="text-sm font-semibold text-white">{p.label}</span>
                  <EstadoChip estado={p.estado} />
                </div>
                <p className="mt-1 text-[11px] text-gray-400">{p.tagline}</p>
                <p className="mt-2 text-[10px] text-cyan-500">🎯 {p.foco}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ruta guiada */}
      <div>
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Ruta guiada</p>
          <button
            type="button"
            onClick={reset}
            className="text-[10px] font-mono text-gray-500 hover:text-cyan-400 transition-colors"
            title="Borra perfil, paso y checklist guardados en este navegador"
          >
            ↺ Reiniciar progreso (v{PROGRESS_SCHEMA_VERSION})
          </button>
        </div>
        <p className="mb-2 text-[10px] font-mono text-gray-600">
          necesidad → hardware/recursos → experimento/validación → proyecto productivo
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {pasos.map((paso, i) => (
            <PasoCard
              key={paso.id}
              paso={paso}
              indice={i}
              activo={i === state.pasoActivo}
              onSelect={() => setPaso(i)}
              perfilId={perfil.id}
              marcados={marcadosPorPaso[paso.id] || []}
              onToggleCheck={toggleCheck}
            />
          ))}
        </div>
      </div>

      <footer className="border-t border-gray-800 pt-3 text-[10px] text-gray-500 leading-relaxed">
        Estado real del sistema: S30 y telemetría V3 son <span className="text-emerald-400">REAL-LOCAL</span>;
        laboratorios y Pyodide son <span className="text-amber-300">SIM</span>; S81/S82, UBTN y el despliegue UBTN
        siguen <span className="text-blue-300">DISENO</span>; el puente acústico local (:8766) está
        <span className="text-orange-400"> SIN_PUENTE</span>; sin evidencia publicada no se afirma resultado
        (<span className="text-gray-400">NO_DATA</span>). El progreso se guarda solo en este navegador (v
        {PROGRESS_SCHEMA_VERSION}); marcar items es una auto-declaración, no evidencia. El diagnóstico de capacidades
        lee stores sin fetch propio y nunca eleva a REAL. La ficha del proyecto es un motor determinista con
        <span className="text-cyan-400"> llmUsed=false</span>. Esta guía no ejecuta captura, inferencia ni despliegue.
      </footer>
    </section>
  );
};

export default MentoriaVivaPanel;

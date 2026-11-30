// mentoriaCatalog.js — Mentoría Viva por Perfil (Subpaso 2B)
//
// Catálogo declarativo de dominio: 4 perfiles × 4 pasos guiados.
// Cadena canónica: necesidad -> hardware/recursos -> experimento/validacion -> proyecto productivo.
//
// REGLA DE HONESTIDAD: este modulo NO eleva el estado de ningun artefacto.
// Los 5 estados de abajo son un SUBCONJUNTO DE GUIA DE UI: NO_DATA y SIN_PUENTE
// son convenciones de presentacion y NO sustituyen al canon de 7 estados de
// pages/cmsc/honesty.js (REAL, REAL-LOCAL, SIM, DISENO, ROTO, HUERFANO, REF).
//
// Ninguna lectura recomendada inventa un docId: todos fueron verificados contra
// knowledgeRegistry.generated.json (51 documentos / 6 categorias). El estado de
// una lectura describe su resolucion en el Knowledge Hub, no la verdad de su texto.

export const ESTADOS_MENTORIA = Object.freeze({
  REAL_LOCAL: 'REAL-LOCAL',
  SIM: 'SIM',
  DISENO: 'DISENO',
  NO_DATA: 'NO_DATA',
  SIN_PUENTE: 'SIN_PUENTE',
});

export const ESTADO_META = Object.freeze({
  'REAL-LOCAL': {
    color: '#00FFa0',
    label: 'Real local',
    detalle: 'Artefacto operativo verificado en el entorno local.',
  },
  SIM: {
    color: '#FFB300',
    label: 'Simulada',
    detalle: 'Modelo o escena de apoyo; no constituye evidencia de campo.',
  },
  DISENO: {
    color: '#66A3FF',
    label: 'Diseño',
    detalle: 'Contrato o ruta planificada; sin implementacion operativa.',
  },
  NO_DATA: {
    color: '#9CA3AF',
    label: 'Sin datos',
    detalle: 'No hay evidencia disponible; no se infiere un resultado.',
  },
  SIN_PUENTE: {
    color: '#F97316',
    label: 'Sin puente',
    detalle: 'Falta el servicio local intermedio; la lectura no se ejecuta.',
  },
});

export const RUTA_PASOS = Object.freeze([
  {
    id: 'necesidad',
    titulo: 'Necesidad',
    icono: '❓',
    descripcion: 'Del problema concreto a una pregunta medible.',
  },
  {
    id: 'hardware-recursos',
    titulo: 'Hardware y recursos',
    icono: '🧰',
    descripcion: 'Que existe de verdad antes de comprar o implementar.',
  },
  {
    id: 'experimento-validacion',
    titulo: 'Experimento y validación',
    icono: '🧪',
    descripcion: 'Medir, conservar la traza y respetar los gates.',
  },
  {
    id: 'proyecto-productivo',
    titulo: 'Proyecto productivo',
    icono: '🚀',
    descripcion: 'Convertir la evidencia en proyecto y conocimiento.',
  },
]);

// --- Recursos reales del ecosistema (nunca rutas inventadas) -----------------
const REC = Object.freeze({
  dashboard: { etiqueta: 'Dashboard · telemetría V3', href: '/dashboard', estado: 'REAL-LOCAL' },
  cmsc: { etiqueta: 'CMSC · señales en vivo', href: '/dashboard-cmsc', estado: 'REAL-LOCAL' },
  telecom: { etiqueta: 'Lab Telecom · FFT (S30)', href: '/lab-telecom', estado: 'REAL-LOCAL' },
  // Paso 1: antes `edge` no existia en REC y `.filter(Boolean)` descartaba en silencio
  // el recurso declarado en agricultor-emprendedor / hardware-recursos. La guia
  // Edge Setup es real (docId verificado), pero el cluster BBB del dashboard es SIM;
  // se publica el enlace a la documentacion sin elevar el runtime a REAL-LOCAL.
  edge: { etiqueta: 'Edge Setup · BeagleBone Black (guía)', href: '/knowledge/doc/edge_setup', estado: 'SIM' },
  robotics: { etiqueta: 'Lab Robótica · escena 3D', href: '/labs/robotics', estado: 'SIM' },
  labs: { etiqueta: 'Catálogo de laboratorios', href: '/labs', estado: 'REAL-LOCAL' },
  dataScience: { etiqueta: 'Data Science · Pyodide', href: '/data-science', estado: 'SIM' },
  ai: { etiqueta: 'IA Predictiva · inferencia', href: '/ai-predictive', estado: 'NO_DATA' },
  hardware: { etiqueta: 'Hardware Catalog · plataformas', href: '/hardware-catalog', estado: 'DISENO' },
  knowledge: { etiqueta: 'Knowledge Hub', href: '/knowledge', estado: 'REAL-LOCAL' },
  proyectos: { etiqueta: 'Proyectos reales', href: '/proyectos', estado: 'REAL-LOCAL' },
  bridge: { etiqueta: 'Puente acústico local (:8766)', href: null, estado: 'SIN_PUENTE' },
  ubtn: { etiqueta: 'UBTN · bioseñal', href: null, estado: 'DISENO' },
  health: { etiqueta: 'Backend health · /api/health/', href: null, estado: 'REAL-LOCAL' },
});

// --- Lecturas: docIds existentes en knowledgeRegistry.generated.json --------
const doc = (docId, titulo, estado = 'REAL-LOCAL') => Object.freeze({
  docId,
  titulo,
  estado,
  href: `/knowledge/doc/${docId}`,
  tipo: 'doc',
});

const LECT = Object.freeze({
  readme: doc('readme', '🌾 SIGC&T Rural'),
  masterdoc: doc('masterdoc', '📘 MASTERDOC v8'),
  planMaestro: doc('plan_maestro', 'PLAN_MAESTRO'),
  boot: doc('system_boot', 'SIGCT_RURAL_SYSTEM_BOOT'),
  adso: doc('adso_guia', 'Guía de refactorización hexagonal'),
  edge: doc('edge_setup', 'Edge Setup · BeagleBone Black'),
  api: doc('api_reference', 'API Reference (needs_review)', 'NO_DATA'),
  contexts: doc('eiarc_contexts', 'EIARC Contexts'),
  principles: doc('eiarc_canonical_principles', 'EIARC Canonical Principles'),
  telemetryGuide: doc('eiarc_telemetry_context_implementation_guide', 'Telemetry Context · Implementation Guide'),
  datasetInventory: doc('research_v2_agriculture_ai_v2_dataset_inventory', 'Dataset V2 · Inventory'),
  datasetStrategy: doc('research_v2_ai_dataset_strategy_v2', 'AI Dataset Strategy V2'),
  mlops: doc('research_v2_ai_mlops_and_training_governance_v2', 'MLOps y gobernanza V2'),
  validationAudit: doc('research_v2_ai_prediction_validation_audit', 'AI Prediction Validation Audit'),
  realityCheck: doc('kb_002_readme_reality_check', 'KB-002 · README Reality Check'),
  aiAudit: doc('kb_003_ai_integration_audit', 'KB-003 · AI Integration Audit'),
});

// --- Plantilla comun de los 4 pasos -----------------------------------------
const BASE_PASOS = Object.freeze({
  necesidad: {
    objetivo: 'Convertir una necesidad concreta en una pregunta medible.',
    acciones: [
      'Escribe el problema con variable, unidad y lugar.',
      'Define qué evidencia cambiaría tu decisión.',
      'Lee una fuente canónica antes de proponer una solución.',
    ],
    criterioSalida: 'Una pregunta falsable con variable, frecuencia y contexto declarados.',
    checklist: [
      { id: 'variable', texto: 'Escribí la variable, la unidad y el lugar del problema.' },
      { id: 'evidencia', texto: 'Definí qué evidencia cambiaría la decisión.' },
      { id: 'fuente', texto: 'Leí una fuente canónica antes de proponer una solución.' },
    ],
  },
  'hardware-recursos': {
    objetivo: 'Inventariar lo que ya opera antes de comprar o implementar.',
    acciones: [
      'Separa lo operativo de lo que es solo diseño.',
      'Identifica el servicio intermedio que hace falta (si lo hay).',
      'Registra el estado honesto de cada recurso que vayas a usar.',
    ],
    criterioSalida: 'Lista de recursos con estado asignado y brecha explicita.',
    checklist: [
      { id: 'separar', texto: 'Separé los recursos que operan de los que son solo diseño.' },
      { id: 'brecha', texto: 'Identifiqué el servicio intermedio que falta (si aplica).' },
      { id: 'estado', texto: 'Registré el estado honesto de cada recurso que voy a usar.' },
    ],
  },
  'experimento-validacion': {
    objetivo: 'Medir con una señal real, conservar la traza y respetar los gates.',
    acciones: [
      'Toma una medición reproducible y guarda su procedimiento.',
      'Compara contra un criterio acordado, no contra una corazonada.',
      'Si no hay dato, reporta NO_DATA en lugar de estimar.',
    ],
    criterioSalida: 'Resultado con metodo, evidencia y estado honesto.',
    checklist: [
      { id: 'medicion', texto: 'Tomé una medición reproducible y guardé su procedimiento.' },
      { id: 'criterio', texto: 'Comparé contra un criterio acordado, no contra una corazonada.' },
      { id: 'nodata', texto: 'Reporté NO_DATA donde no hubo dato, sin estimar un resultado.' },
    ],
  },
  'proyecto-productivo': {
    objetivo: 'Convertir la evidencia en proyecto verificable y conocimiento citables.',
    acciones: [
      'Enlaza el resultado con su proyecto o documento de origen.',
      'Publica la evidencia en el Knowledge Hub sin inflar su estado.',
      'Declara qué queda pendiente y bajo qué gate se habilitara.',
    ],
    criterioSalida: 'Proyecto con evidencia enlazada y deuda explicita.',
    checklist: [
      { id: 'enlace', texto: 'Enlazé el resultado con su proyecto o documento de origen.' },
      { id: 'publicacion', texto: 'Publiqué la evidencia sin inflar su estado.' },
      { id: 'deuda', texto: 'Declaré qué queda pendiente y bajo qué gate se habilitará.' },
    ],
  },
});

// --- Los cuatro perfiles -----------------------------------------------------
export const PERFILES = Object.freeze([
  {
    id: 'agricultor-emprendedor',
    label: 'Agricultor / Emprendedor',
    icono: '🌱',
    tagline: 'Del problema de campo a una decisión verificable.',
    preguntaInicial: '¿Qué decisión agrícola necesitas tomar con datos que hoy no tienes?',
    foco: 'Telemetría real + clima externo + evidencia de campo',
    // Paso 1: el canon (NAVIGATION_MODEL §4 nota, U1_BLOCKERS_RESOLUTION §1) declara
    // Agricultor = objetivo futuro GATED (CE-02): sin MVP real (UBTN o Agricultura V2).
    // El perfil deja de auto-declararse REAL-LOCAL; sus pasos siguen citando recursos
    // reales consultables, pero la meta del perfil es ruta de diseno, no oferta de valor.
    estado: 'DISENO',
    notaGobernanza: 'Objetivo futuro gated (CE-02): sin MVP productivo real (UBTN o Agricultura V2). Se presenta como ruta de diseño, no como despliegue disponible.',
    pasos: {
      necesidad: {
        estado: 'REAL-LOCAL',
        nota: 'La telemetría V3 existe; el histórico depende del backend. Sin servicio, la UI degrada a estado honesto y no a una gráfica inventada.',
        recursos: ['dashboard', 'knowledge'],
        lecturas: ['readme', 'masterdoc'],
      },
      'hardware-recursos': {
        estado: 'REAL-LOCAL',
        nota: 'BBB-01/02/03 y el mic S30 operan en local. UBTN sigue DISENO: no hay compra, firmware ni despliegue fisico.',
        recursos: ['edge', 'cmsc', 'hardware', 'ubtn'],
        lecturas: ['edge', 'planMaestro'],
      },
      'experimento-validacion': {
        estado: 'REAL-LOCAL',
        nota: 'S30 (FFT local) es REAL-LOCAL. S81/S82 siguen DISENO y el puente :8766 no esta activo: sin puente no hay ingesta acustica.',
        recursos: ['telecom', 'cmsc', 'bridge'],
        lecturas: ['telemetryGuide', 'datasetStrategy'],
      },
      'proyecto-productivo': {
        estado: 'REAL-LOCAL',
        nota: 'El catálogo de proyectos es real y muestra estados mixtos (operativo/diseno/marco); no se declara desplegado lo que solo esta disenado.',
        recursos: ['proyectos', 'knowledge'],
        lecturas: ['datasetInventory'],
      },
    },
  },
  {
    id: 'estudiante-aprendiz',
    label: 'Estudiante / Aprendiz',
    icono: '🎓',
    tagline: 'Aprender midiendo, con evidencia que puedes citar.',
    preguntaInicial: '¿Qué puedes medir hoy con el laboratorio y explicar con una fuente verificable?',
    foco: 'Laboratorios + lecturas canónicas + trazabilidad',
    estado: 'SIM',
    pasos: {
      necesidad: {
        estado: 'REAL-LOCAL',
        nota: 'Puedes partir de una pregunta real y contrastarla con la documentacion canonica del repositorio.',
        recursos: ['labs', 'knowledge'],
        lecturas: ['adso', 'boot'],
      },
      'hardware-recursos': {
        estado: 'SIM',
        nota: 'Math V2 y los simuladores son SIM; el mic S30 y la telemetría V3 si son REAL-LOCAL. No confundas la escena 3D con telemetría de campo.',
        recursos: ['labs', 'robotics', 'telecom'],
        lecturas: ['principles', 'contexts'],
      },
      'experimento-validacion': {
        estado: 'SIM',
        nota: 'Pyodide corre en el navegador, pero los modelos del laboratorio son SIM y no se elevan a evidencia productiva.',
        recursos: ['dataScience', 'telecom'],
        lecturas: ['realityCheck', 'validationAudit'],
      },
      'proyecto-productivo': {
        estado: 'NO_DATA',
        nota: 'Sin evidencia publicada en el hub, el proyecto queda como propuesta: NO_DATA, no como resultado aprobado.',
        recursos: ['knowledge', 'proyectos'],
        lecturas: ['masterdoc'],
      },
    },
  },
  {
    id: 'tecnico-campo',
    label: 'Técnico de campo',
    icono: '🛠️',
    tagline: 'Operar, diagnosticar y dejar registro del estado real.',
    preguntaInicial: '¿Qué equipo o señal falla y cómo lo confirmas sin inventar datos?',
    foco: 'Salud del backend + clúster + diagnóstico honesto',
    estado: 'REAL-LOCAL',
    pasos: {
      necesidad: {
        estado: 'REAL-LOCAL',
        nota: 'El health real del backend es /api/health/; no existe un alias literal /health en el codigo.',
        recursos: ['dashboard', 'health'],
        lecturas: ['edge', 'api'],
      },
      'hardware-recursos': {
        estado: 'SIN_PUENTE',
        nota: 'BBB y sensores V3 operan; el cliente de RobotTelemetry esta ROTO y se reporta como tal. Sin bridge :8766, los paneles acusticos muestran SIN_PUENTE.',
        recursos: ['bridge', 'dashboard', 'robotics'],
        lecturas: ['edge', 'api'],
      },
      'experimento-validacion': {
        estado: 'REAL-LOCAL',
        nota: 'Repite la lectura y conserva la traza del estado observado. Un 502 del servicio de IA se reporta, no se disfraza de exito.',
        recursos: ['health', 'cmsc', 'ai'],
        lecturas: ['telemetryGuide', 'aiAudit'],
      },
      'proyecto-productivo': {
        estado: 'DISENO',
        nota: 'Los procedimientos de campo estan documentados; el despliegue fisico UBTN queda diferido hasta compra, montaje y 3 jornadas de evidencia.',
        recursos: ['proyectos', 'ubtn', 'knowledge'],
        lecturas: ['planMaestro', 'mlops'],
      },
    },
  },
  {
    id: 'investigador-ingeniero',
    label: 'Investigador / Ingeniero',
    icono: '🔬',
    tagline: 'Diseñar, validar y gobernar con métricas auditables.',
    preguntaInicial: '¿Qué hipótesis puedes falsar con el dataset y el protocolo canónico?',
    foco: 'Gobernanza de benchmark + dataset C0 + gates',
    estado: 'DISENO',
    pasos: {
      necesidad: {
        estado: 'REAL-LOCAL',
        nota: 'La gobernanza M1/M2 esta cerrada: M1 es baseline congelado y M2 challenger sin promocion (ECE no supera al baseline).',
        recursos: ['knowledge', 'cmsc'],
        lecturas: ['masterdoc', 'contexts'],
      },
      'hardware-recursos': {
        estado: 'DISENO',
        nota: 'S81/S82 y UBTN siguen DISENO; ONNX no se activa en solitario. El puente acustico local no esta operativo.',
        recursos: ['ubtn', 'bridge', 'hardware'],
        lecturas: ['datasetStrategy', 'mlops'],
      },
      'experimento-validacion': {
        estado: 'NO_DATA',
        nota: 'C0 = 290 WAV / 281 accepted,pass / 9 quarantine; G-DS-1, G-DS-2 y G-DS-6 FAIL. Sin modelo desplegable, la inferencia productiva es NO_DATA.',
        recursos: ['cmsc', 'telecom', 'ai'],
        lecturas: ['datasetInventory', 'validationAudit'],
      },
      'proyecto-productivo': {
        estado: 'DISENO',
        nota: 'La evidencia gobernada es publicable como documento; no se promueve M2 ni se re-entrena M1. C1 (referencia) nunca se mezcla con C0.',
        recursos: ['knowledge', 'proyectos'],
        lecturas: ['mlops', 'datasetStrategy'],
      },
    },
  },
]);

export function getPerfil(perfilId) {
  return PERFILES.find((perfil) => perfil.id === perfilId) || null;
}

/** Devuelve los 4 pasos guiados de un perfil, con recursos y lecturas resueltas. */
export function getRutaGuiada(perfilId) {
  const perfil = getPerfil(perfilId);
  if (!perfil) return [];
  return RUTA_PASOS.map((paso) => {
    const propio = perfil.pasos[paso.id] || {};
    return {
      ...paso,
      ...BASE_PASOS[paso.id],
      ...propio,
      id: paso.id,
      titulo: paso.titulo,
      icono: paso.icono,
      recursos: (propio.recursos || []).map((key) => REC[key]).filter(Boolean),
      lecturas: (propio.lecturas || []).map((key) => LECT[key]).filter(Boolean),
    };
  });
}

export const PERFIL_IDS = Object.freeze(PERFILES.map((perfil) => perfil.id));

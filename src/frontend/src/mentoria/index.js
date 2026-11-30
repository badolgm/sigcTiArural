// Barrel del modulo de Mentoría Viva (Subpaso 2B + Pasos 1 y 2).
// Punto de entrada publico: el resto de la UI importa desde aqui, sin acoplarse
// a la estructura interna del catalogo ni del panel.

export { default as MentoriaVivaPanel } from './MentoriaVivaPanel.jsx';
export { default as MentoriaVivaPage } from './MentoriaVivaPage.jsx';
export {
  ESTADOS_MENTORIA,
  ESTADO_META,
  RUTA_PASOS,
  PERFILES,
  PERFIL_IDS,
  getPerfil,
  getRutaGuiada,
} from './mentoriaCatalog.js';
export {
  CAPACIDAD_SCHEMA_VERSION,
  CAPACIDAD_ESTADOS,
  normalizarEstadoCapacidad,
  metaEstadoCapacidad,
  diagnosticarCapacidades,
  useMentoriaCapabilities,
} from './mentoriaCapabilities.js';
export {
  PROJECT_CARD_SCHEMA_VERSION,
  PROJECT_CARD_ORIGEN,
  estadoEvidenciaDe,
  generarFichaProyecto,
  useMentoriaProjectCard,
} from './mentoriaProjectCard.js';

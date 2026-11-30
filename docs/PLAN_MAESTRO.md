# Plan Maestro — SIGC&T Rural / EIARC

| Campo | Valor |
|---|---|
| Versión | **v8.6 (consolidada)** |
| Estado | **Fases 7 y 8 cerradas por acta gobernada (2026-11-29)** · Gate `U1` = **`GO` gobernado** (condicionado a `U1.0`) · Fase 9 **habilitada** (un MVP por línea) |
| Responsable | Bernardo Adolfo Gómez Montoya |
| Metodología | Iterativa, incremental y verificable |
| Última revisión | 2026-11-29 (cierre gobernado Fases 7/8; snapshot 2026-11-23 preservado en el respaldo indicado abajo) |
| Identidad canónica | [`docs/ECOSYSTEM_IDENTITY.md`](ECOSYSTEM_IDENTITY.md) |

> **Alcance de este documento.** Es la hoja de ruta técnica vigente: visión, arquitectura, fases y criterios de aceptación. La definición autoritativa de la identidad del ecosistema y de EIARC no vive aquí, sino en [`ECOSYSTEM_IDENTITY.md`](ECOSYSTEM_IDENTITY.md). El detalle operativo se consulta en [`MASTERDOC.md`](MASTERDOC.md) y en los reportes enlazados al final. El contenido íntegro de la versión anterior se conserva, sin borrado, en `.local_backups/02_arquitectura_y_gobernanza/PLAN_MAESTRO_ORIGINAL_RESPALDO_2026_11_23.md`.

> **`supersedes` (2026-11-29, cierre documental del Paso 1):** el estado «Fase 7 en curso · Fase 8 en curso · Fase 9 planificada» y la fecha de revisión 2026-11-23 se conservan como snapshot histórico y quedan **supersedidos** por el acta gobernada registrada en §3.4-§3.5 y en `MASTERDOC.md`: Fases 7 y 8 **cerradas**, Gate `U1` = **`GO` gobernado** (condicionado a `U1.0`) y Fase 9 **habilitada** con un MVP por línea. Sin operaciones Git, sin código y sin despliegue.

---

## 1. Visión

**SIGC&T Rural** es un ecosistema de conocimiento e investigación aplicada, construido sobre bounded contexts (DDD), que se materializa en una plataforma web Cloud/Edge para integrar telemetría, laboratorios virtuales, IA, formación y documentación técnica del sector agropecuario. Su propósito no es clasificar datos: es permitir que una señal real se mida, se modele, se valide y se convierta en evidencia que vuelve al conocimiento.

**EIARC** (Ecosistema de Inteligencia Artificial y Robótica para el Campo) es el caso de uso productivo del ecosistema: la demostración de que lo construido en SIGC&T Rural resuelve un problema agropecuario real. No es una plataforma paralela ni un paraguas; su definición canónica, sus principios y sus límites están en [`ECOSYSTEM_IDENTITY.md`](ECOSYSTEM_IDENTITY.md). La expansión hacia apicultura, piscicultura, ganadería/avicultura e invernaderos se trata como **Fase 9**, se planifica por MVPs individuales y no se inicia mientras no cierren las Fases 7 y 8.

**Principios de continuidad**

- La documentación no se elimina: lo que deja de ser vigente se archiva y se preserva como histórico (NADA DESAPARECE).
- La refactorización es quirúrgica, incremental y verificable; no se rompe funcionalidad operativa para avanzar.
- Toda afirmación técnica lleva evidencia: ejecución, prueba, métrica o documento con fecha y autor.
- Arquitectura, implementación, infraestructura y documentación se mantienen coherentes entre sí.
- La tecnología se adopta por una necesidad verificable del dominio, no por tendencia.

---

## 2. Arquitectura vigente

### 2.1 Topología actual

```mermaid
flowchart LR
    CAP["Captura<br/>sensores · cámara USB · micrófono"] --> TEL["telemetry"]
    TEL --> LAB["labs"]
    LAB --> AIA["ai_advisory"]
    USR["users"] --> LAB
    CUR["cursos"] --> LAB
    AIA <--> IA["Servicio de IA<br/>FastAPI"]
    TEL --> DB[("PostgreSQL")]
    AIA --> DB
    LAB --> UI["Frontend<br/>React / Vite"]
    TEL --> UI
    AIA --> UI
```

El núcleo es un **Modular Monolith** con límites hexagonales por contexto. El servicio de IA en **FastAPI** corre como proceso desacoplado por sus dependencias y ciclo de vida propio; el frontend **React/Vite** se sirve de forma independiente y **PostgreSQL** es la persistencia compartida. El objetivo es mantener fronteras claras sin convertir prematuramente el sistema en una arquitectura distribuida.

### 2.2 Contextos delimitados

| Contexto | Responsabilidad | Frontera / contrato |
|---|---|---|
| `telemetry` | Ingesta, normalización y persistencia de lecturas de sensores | `SensorReading` y puertos de repositorio; entrada de señales reales |
| `labs` | Laboratorios y estrategias de dominio | `LaboratorioStrategyFactory` (Strategy/Factory) por línea de trabajo |
| `ai_advisory` | Puente hacia inferencia, validación y gobernanza de modelos | `AIServicePort`, contratos de inferencia y métricas verificables |
| `cursos` | Contenido académico y formación | Catálogo curado y recursos académicos abiertos referenciados |
| `users` | Identidad, roles y sesión | Contrato de autenticación del núcleo |

### 2.3 Evolución controlada hacia EIARC

- El contexto `labs` ya usa Strategy/Factory: una nueva línea de producción se agrega como **una estrategia de dominio nueva**, sin reescribir las existentes.
- `telemetry` es el punto natural de entrada de nuevas señales (ambientales, biométricas, acústicas), sin modificar el contrato de `SensorReading`.
- `ai_advisory` puede incorporar nuevos modelos detrás del mismo `AIServicePort`, manteniendo separadas las capacidades existentes de las nuevas.
- `cursos` es el contexto donde se formalizaría la expansión educativa, sin confundir el ecosistema con un LMS.
- Cada expansión se ejecuta como **MVP individual** con criterios de salida explícitos y después de cerrar Fases 7 y 8.

---

## 3. Mapa real de fases

```mermaid
flowchart LR
    P1["F1 · Fundamentos"] --> P2["F2 · Cloud"] --> P3["F3 · Edge → Cloud"] --> P4["F4 · IA"] --> P5["F5 · Contenido"] --> P6["F6 · Robótica"]
    P6 --> P7["F7 · Refactorización modular<br/><b>EN CURSO</b>"]
    P7 --> P8["F8 · Observabilidad y hardening<br/><b>EN CURSO · PRIORIDAD</b>"]
    P8 -.-> P9["F9 · Expansión EIARC<br/><b>PLANIFICADA</b>"]
```

### 3.1 Fases 1–6 — base arquitectónica y funcional consolidada

| Fase | Resultado consolidado | Estado |
|---|---|---|
| 1 · Fundamentos y arquitectura | Requisitos, plano arquitectónico y stack definidos | Completada |
| 2 · Prototipo Cloud | Comunicación backend/frontend y primer despliegue | Completada |
| 3 · Flujo Edge → Cloud | Pipeline sensor → gateway → API → dashboard | Completada |
| 4 · Integración de IA | Entrenamiento, inferencia y asistente por voz | Completada, con evolución posterior |
| 5 · Contenido académico y pulido | Biblioteca, laboratorios virtuales, UI/UX y artefactos SENA | Completada |
| 6 · Robótica e integración | Contratos de comandos, telemetría de actuadores y control por voz | Completada funcionalmente; cliente de telemetría pendiente de saneo |

Estas fases son la base ya construida. No se reelaboran sus bitácoras aquí: su registro detallado permanece en la documentación histórica y de continuidad.

### 3.2 Fase 7 — Refactorización modular por contextos (en curso)

**Objetivo.** Consolidar el Modular Monolith con límites hexagonales por bounded context, separando reglas de negocio de frameworks y vistas sin interrumpir la operación.

**Líneas de trabajo**

- **Arquitectura:** estructura dominio → puertos → aplicación → infraestructura dentro de cada contexto.
- **Contratos:** puertos explícitos y documentados (`RepositoryPort`, `AIServicePort`, puertos de laboratorio), con productor y consumidor identificados.
- **Dominio:** migración progresiva de lógica hacia estrategias y reglas propias, usando Strategy/Factory donde ya aplica.
- **Entornos:** alineación de Docker, variables y puertos sin afectar otros proyectos locales.
- **Continuidad:** documentación como fuente única, con registro de fecha, autor y evidencia.

**Criterios de salida.** Cada contexto con límites explícitos; contratos consumibles y versionados; cambios verificables con evidencia; funcionalidad existente intacta.

### 3.3 Fase 8 — Continuidad operativa, observabilidad y hardening (prioridad actual)

**Objetivo.** Dejar el sistema reproducible, verificable y seguro para avanzar, con honestidad explícita sobre el estado de cada pipeline.

**Líneas de trabajo**

- Arranque reproducible: base de datos → migraciones → backend → servicio de IA → frontend.
- Checklist por entorno (Docker, entornos virtuales, puertos, variables) y aislamiento frente a otros proyectos.
- Observabilidad mínima: logs estructurados, health checks y trazabilidad de errores.
- Validación de pipelines reales conforme al estado verificado de cada línea (§3.4).
- Gobernanza documental: una sola fuente de verdad, sin duplicados ni borrados.

**Criterios de salida.** Arranque reproducible desde cero; health checks verificados; entornos aislados; pipelines con estado honesto y evidencia asociada.

### 3.4 Estado honesto de las líneas técnicas

| Línea | Estado verificado | Veredicto | Siguiente paso |
|---|---|---|---|
| **Visión · M1 / M2** | M1: baseline oficial congelado (macro-F1 `0.9899`, ECE `0.0313`). M2: challenger validado (macro-F1 `0.9937`, ECE `0.0332`). | **Promoción no procede**: el ECE de M2 no supera al de M1. *Servir tráfico no equivale a promover un modelo.* | Mantener el acta de gobernanza; activación operativa de ONNX (`AI-R3` / `AI-R4`) sin cambiar el baseline. |
| **Audio · CMSC** | 8 muestras reales `REAL-LOCAL`; esquema `1.3.0` (42 columnas); `G-DS-1 FAIL` (7 MIDs `UNVERIFIED`); `G-DS-2` incumplido. | Capas `REF` y `C0` aisladas; S81/S82 en `DISENO`. | Cerrar los MIDs pendientes y consolidar `C0`; nunca mezclar `REF` con evaluación. |
| **Video · USB** | Contrato validado: `source_tier=T0`, `capture_source=usb_webcam`, `audio_track_id=null`, `license=PROPIO`, `state=REAL-LOCAL`, `frame_ids[]` perezoso, `split_group_key=video_id`. | Contrato cerrado (D-1..D-4). | Integrar el contrato al pipeline de datos sin reabrir decisiones ya tomadas. |

Frente conocido dentro de Fase 8: el cliente de robótica apunta hoy a un puerto distinto del backend real; se sanea sin modificar al productor de telemetría.

> **`supersedes` (2026-11-29, Bloque D — diagnóstico solo lectura sobre `feat/ml-vision-audio-pipeline` @ `9811d7c`):** la fila «Audio · CMSC» de §3.4 («8 muestras reales») es un snapshot de 2026-11-23, **supersedido** por el conteo verificado hoy: **290 WAV · 290 filas · 281 `accepted,pass` · 9 `quarantine`**; `G-DS-1 FAIL` (7 MIDs `UNVERIFIED`), `G-DS-2 FAIL`, `G-DS-3 PASS` solo del CLI (290 filas `partition=unassigned`, `holdout=0`, `sg4_holdout_reserved=false`), `G-DS-4 PASS`, `G-DS-5 PASS` y `G-DS-6 FAIL`. S81/S82 permanecen `DISENO`: el conteo no eleva gates ni autoriza ONNX en solitario ni mezcla C1 (ESC-50) con C0. La capa «mentoría viva por perfil» sigue siendo **principio/diseño, no funcionalidad operativa** (el selector de persona figura como GAP en `SIGCTIARURAL_DASHBOARD_GAP_ANALYSIS.md` y `SIGCTIARURAL_COMPONENT_MAP.md`). No hay acta que cierre formalmente Fases 7/8 ni firma del gate U1 / `D-A-7`, de modo que Fase 9 continúa **planificada** y el MVP UBTN sigue sin ejecutarse. Esta nota no cambia el estado de las fases ni autoriza implementación.

> **`supersedes` (2026-11-29, cierre gobernado del Paso 1):** la nota anterior se preserva como diagnóstico fechado y su último párrafo queda **supersedido** por el acta ejecutiva de Bernardo. **Fase 7** se cierra sobre sus criterios de salida (contextos con límites explícitos; contratos consumibles y versionados; cambios verificables con evidencia; funcionalidad existente intacta) y **Fase 8** se cierra sobre los suyos (arranque reproducible desde cero; health checks verificados; entornos aislados; pipelines con estado honesto y evidencia). **Salvedad agendada:** el saneamiento acotado de puertos/rutas del cliente HTTP `VITE_API_URL` (convención incompatible entre `AuthContext.jsx` y `useRoboticsApi.js`) queda como **tarea de ejecución antes de publicar**; no se ejecuta aquí, no toca al productor de telemetría y no invalida el acta. Con esto, el gate `U1` pasa de `NO GO` / `GO CON CONDICIONES` a **`GO` gobernado**, condicionado a `U1.0` (snapshot funcional + regresión baseline) y a los criterios verificados. `render.yaml` permanece pausado: sin push ni deploy. La mentoría viva por perfil sigue siendo **principio/diseño** hasta su propia misión de implementación.

> **`supersedes` (2026-11-29, Subpaso 2B — implementación modular de Mentoría Viva por Perfil):** la cláusula anterior («sigue siendo principio/diseño») queda **supersedida en su dimensión de GUI**: la mentoría viva cuenta ahora con un módulo de dominio declarativo (`src/frontend/src/mentoria/mentoriaCatalog.js`), un panel (`MentoriaVivaPanel.jsx`), una vista delgada (`MentoriaVivaPage.jsx`), un barrel (`index.js`) y una ruta aditiva `/mentoria` con descubrimiento en `TopNav`. Los cuatro perfiles (agricultor/emprendedor, estudiante/aprendiz, técnico de campo, investigador/ingeniero) exponen la ruta `necesidad → hardware/recursos → experimento/validación → proyecto productivo`, prerequisitos y lecturas recomendadas apuntando solo a `docId` reales del registry. Las etiquetas `REAL-LOCAL` · `SIM` · `DISENO` · `NO_DATA` · `SIN_PUENTE` son un **subconjunto de guía de UI**: no sustituyen al canon de 7 estados ni elevan el estado de S81/S82, UBTN, ONNX, M1/M2 ni de ningún proyecto. Cero `.md` nuevos, cero operaciones Git de escritura, sin tocar los 5 archivos protegidos del corte A+B ni `data/`, `benchmark/`, `tools/` o el registry. `npm run build` ejecutado; `render.yaml` sigue pausado.

> **`supersedes` (2026-11-29, Paso 1 — Mentoría Viva interactiva y verificable):** la nota del Subpaso 2B se preserva y se **amplía en su dimensión de GUI** con tres correcciones ejecutadas sobre el mismo HEAD `8386f6a`, sin commit ni push. (1) **`edge` resuelto**: `REC.edge` se define en `mentoriaCatalog.js` enlazando el `docId` verificado `edge_setup` con estado `SIM` (la guía existe; el cluster BBB del dashboard es simulado, no se eleva a `REAL-LOCAL`); antes `.filter(Boolean)` descartaba en silencio el recurso declarado en `agricultor-emprendedor / hardware-recursos`. Verificación: **0 recursos y 0 lecturas perdidos en 4 perfiles × 4 pasos**. (2) **HTML válido + gobernanza del perfil inicial**: `MentoriaVivaPanel.jsx` elimina el `<Link>` anidado en `<button>` (el encabezado es el único botón; el detalle con enlaces vive en un `<div>` hermano) y arranca en `estudiante-aprendiz`; `agricultor-emprendedor` pasa a `DISENO` con `notaGobernanza` explícita (objetivo futuro **GATED** CE-02, sin MVP real), en línea con `SIGCTIARURAL_DASHBOARD_NAVIGATION_MODEL.md` §4 y `SIGCTIARURAL_U1_BLOCKERS_RESOLUTION.md` §1. (3) **Persistencia v1 + checklist**: módulo `mentoriaProgress.js` guarda `(perfil, paso, checklist)` en `localStorage` con esquema `sigct-mentoria-progress` v1, saneo fail-closed y botón de reinicio; 3 ítems por paso como **auto-declaración local**, no verificación del sistema — marcar no eleva estados ni valida evidencia (la contrastación con stores vivos queda para el Paso 2). `npm run build` EXIT 0 (37,59 s en la pasada final; el Knowledge Hub empaqueta estos `.md` canónicos vía `import.meta.glob`, por lo que el hash del artefacto se desplaza al registrar la bitácora): los 5 orígenes Render presentes en el bundle son literales preexistentes de `cloud.js` y documentación del Knowledge Hub, **no variables de entorno horneadas**. Cero `.md` nuevos (`mentoriaProgress.js` es módulo JS); `git diff --exit-code` sobre los 5 protegidos = 0 y 10 hashes críticos coinciden con HEAD; `render.yaml` sigue pausado y sin tocar `data/`, `benchmark/`, `tools/` ni el registry. Sin UBTN/firmware, sin ONNX, sin M2 `single-use`, sin reentrenar M1 y sin mezclar C1 con C0.

> **`supersedes` (2026-11-29, Paso 2 — sonda de capacidades de solo lectura):** la nota del Paso 1 se preserva y se **amplía sin reescribirla**: la contrastación con stores vivos que allí se reservaba queda implementada como capa aditiva y determinista. Nuevo módulo `src/frontend/src/mentoria/mentoriaCapabilities.js`: **sin fetch propio, sin publicar en stores, sin localStorage, sin elevar a `REAL`, sin reescribir `llmUsed`**. Lee instantáneas ya existentes de `useLabStore` (`mathLiveSignal`, `bridgeStatus`, `signalRegistry.huerfano`, `electronicsData`), `visionEvidence`, `voiceContext` y el canon de `honesty.js`; emite 5 registros `{capacidad, estado, fuente, evidencia, accionSugerida}` (`inferencia-vision`, `senal-s35`, `simulacion-laboratorio`, `puente-acustico`, `asistente-voz`). `NO_DATA` cuando no hay `inference_executed=true` en la sesión; `SIN_PUENTE` sin transporte verificado (`:8766` / `/assist`); `REAL` se degrada a `REAL-LOCAL` y lo desconocido a `NO_DATA`. El panel `MentoriaVivaPanel.jsx` monta el diagnóstico con un único CTA navegacional a `/ai-predictive` para captura autorizada: **`/mentoria` no dispara inferencias**. Verificación aislada (esbuild con `import.meta.env` dev-neutral, fuera del repo): 5 capacidades · estados base `NO_DATA,NO_DATA,NO_DATA,SIN_PUENTE,SIN_PUENTE` · CTA solo en inferencia · `REAL_emitido=false` (incluso con señal publicada que declara `REAL`) · `determinista=true` · entradas no mutadas · `normalizar(REAL)=REAL-LOCAL`. Estructura: 3 bloques button, **0 `<Link>` anidado**, 0 `fetch(` en `src/frontend/src/mentoria/`. `npm run build` EXIT 0 en modo dev-neutral; el bundle contiene 1 hit de `mentoria-capabilities-v1` y los mismos 5 literales Render preexistentes del Paso 1 (no variables horneadas). Se reporta el resultado del build sin nombre de artefacto: el Knowledge Hub empaqueta estos `.md` vía `import.meta.glob` y registrar la bitácora desplaza el hash. Cero `.md` nuevos; cero operaciones Git de escritura; 5 protegidos y 10 hashes críticos intactos. Sin UBTN/firmware, ONNX, M2 `single-use`, reentrenamiento de M1 ni mezcla C1/C0; `render.yaml` sigue pausado.

> **`supersedes` (2026-11-29, Paso 3 — ficha de proyecto y voz contextual aditiva):** la nota del Paso 2 se preserva y se **amplía sin reescribirla**. Nuevo módulo puro `src/frontend/src/mentoria/mentoriaProjectCard.js` (`mentoria-project-card-v1`): **sin fetch, sin inferencia, sin localStorage y con `llmUsed:false` fijo**. Genera una ficha estructurada del proyecto productivo a partir del perfil del catálogo, la auto-declaración del checklist (Paso 1), las lecturas con `docId` verificados del registry y el diagnóstico de capacidades (Paso 2); integrado en `MentoriaVivaPanel.jsx` y exportado desde `index.js`. El estado de evidencia se agrega de forma **conservadora** (`ROTO → NO_DATA → SIN_PUENTE → … → REAL-LOCAL`) y **nunca emite `REAL`**; el progreso declarado se presenta en un carril separado del estado del sistema. Voz: 5 módulos **aditivos** (`services/voiceCommands.js`, `services/voiceProfileContext.js`, `hooks/useVoiceStatusMachine.js`, `components/VoiceStatusBadge.jsx`, `services/voiceTransport.js`). El comando `mentoria` → `/mentoria` se resuelve en `voiceCommands.js` con **prioridad estricta del baseline** (`resolveVoiceTarget` gana siempre; los 12 comandos del `/assist` quedan intactos); el envoltorio de transporte **delega en el `postVoiceAudio` canónico, sin fetch propio**, y publica la traza en un bus local para el badge. `VoiceAssistant.jsx` y `voiceContext.js` permanecen hash-idénticos a HEAD (`48339cd1f0de` y `f8cdd35bf60e`), sin reescritura. **Límite declarado:** navegabilidad aditiva de cliente; el backend `/assist` aún no emite el token `mentoria` (soporte fuera de alcance), por lo que **no se reporta voz en vivo, E2E ni regresión visual**. Verificación aislada (esbuild dev-neutral, fuera del repo): ficha determinista y congelada, `llmUsed=false`, `REAL_emitido=false`, 4 pasos / 7 lecturas únicas, `estadoEvidencia(REAL,NO_DATA)=NO_DATA`; resolvente `Ir a mentoría viva → /mentoria`, `Ir a laboratorios → null`, y `resolverNavegacionVoz({target:'labs', transcript:'mentoria'}) → /labs` con origen `BASELINE_12` (precedencia demostrada); máquina de estados `SIN_PUENTE → CON_TRAZA → ROTO`, 0 `fetch(` en los 6 módulos nuevos, 0 `<Link>` anidado en botón. `npm run build` EXIT 0 en ambos puntos (antes y después de la bitácora), modo dev-neutral; no se fija nombre de artefacto porque la bitácora se empaqueta vía `import.meta.glob` y desplaza el hash. Cero `.md` nuevos; cero operaciones Git de escritura; 5 protegidos y 10 hashes críticos intactos; UBTN `DISENO`, sin ONNX, sin M2 `single-use`, sin reentrenar M1, sin mezclar C1/C0; `render.yaml` pausado.

> **`supersedes` (2026-11-29 · ratificación D5-A..D5-D para el holdout agrícola):** las decisiones que §9.1 de `docs/ai/AI_R5_HOLDOUT_STRATEGY_REPORT.md` mantenía como abiertas quedan **ratificadas explícitamente por Bernardo** en esa fecha. **D5-A** ≥30 muestras/clase (480 totales en 16/16 clases; objetivo 50/clase) · **D5-B** captura de campo con fitopatólogo / SENA para ground truth · **D5-C** adjudicación por fitopatólogo con κ ≥0.80 · **D5-D** `HOLDOUT_PASS` = macro-F1 ≥0.80, ninguna clase <0.60 y ECE ≤0.10. La ratificación es gobernanza, **no ejecución**: **`G-3b` sigue ABIERTO** hasta materializar y verificar **G3b-1..G3b-8**; `real_world_holdout_v1` queda vacío (0 archivos) e intocable. **ONNX permanece dormido** (`AI_BACKEND=tf` por defecto); M1 baseline congelado, M2 challenger sin promoción; sin captura, entrenamiento, evaluación, publicación, firmware UBTN ni mezcla C1/C0. Sin operaciones Git de escritura ni `.md` nuevos.

### 3.5 Fase 9 — Expansión futura planificada (UBTN / nuevas líneas)

**Estado:** planificada, sin ejecución ni fecha de cierre. No se inicia hasta cerrar Fases 7 y 8.

**Alcance acotado**

- Incorporar nuevas líneas de producción al contexto `labs` con el mismo patrón Strategy/Factory ya validado en los laboratorios actuales.
- Formalizar el subdominio biométrico **UBTN** (Universal Biological Telemetry Node) en `telemetry` + `ai_advisory`. Su familia documental está en diseño cerrado y auditado; entrada: [`docs/UBTN/UBTN_INDEX.md`](UBTN/UBTN_INDEX.md).
- Declarar puertos propios del subdominio (`BiologicalReadingRepositoryPort`, `BiologicalNodeRepositoryPort`, `BioAlertPort`) sin modificar `SensorReading` (ADR-UBTN-01).

**Regla de ejecución:** un MVP por línea. Para UBTN, una sola variable vital validada de extremo a extremo — sensor → ingesta → almacenamiento → visualización → alerta — antes de sumar variables o especies. Cualquier ampliación requiere aprobación y gate propios.

> **`supersedes` (2026-11-29, acta gobernada del Paso 1):** el estado «planificada, sin ejecución ni fecha de cierre» de esta sección queda **supersedido** por la ratificación de Bernardo. **Fase 9 queda habilitada**, sin ejecutar, bajo la regla intacta de un MVP por línea: para UBTN el MVP es **`BODY_TEMP` / `DS18B20`** (temperatura corporal), con `HR/RR` y actividad diferidos. Secuencia inmediata: **`U1.0` (snapshot funcional + regresión baseline) → `U1.1`** (Hardware Catalog aditivo). UBTN permanece **`DISENO`** hasta compra, montaje y evidencia de 3 jornadas; la habilitación no autoriza hardware, firmware, ONNX, re-entrenamiento de M1, re-ejecución de M2 ni mezcla C1/C0, y no levanta el pausado `render.yaml`. El saneamiento de `VITE_API_URL` se ejecuta como tarea acotada antes de publicar, conforme al acta de Fase 8 en §3.4.

---

## 4. Criterios de calidad y entregables

### 4.1 Criterios de calidad (verificables)

1. **Arquitectura:** límites por contexto explícitos; las dependencias apuntan hacia el dominio.
2. **Contratos:** todo puerto tiene contrato, versión y consumidor identificado.
3. **Honestidad:** cada dato, modelo o vista declara su estado (`REAL`, `REAL-LOCAL`, `REF`, `SIM`, `DISENO`, `ROTO`, `HUERFANO`); la evidencia precede a la afirmación.
4. **Trazabilidad:** cada cambio deja prueba ejecutable o registro documental con fecha y autor.
5. **Reproducibilidad:** arranque y validación reproducibles desde cero en un entorno aislado.
6. **Preservación:** lo obsoleto se archiva; nada se borra ni se sobrescribe sin respaldo.
7. **Alineación:** sin incorporaciones tecnológicas que no respondan a una necesidad demostrada del dominio.

### 4.2 Entregables del proyecto

- Plataforma web funcional con dashboard, laboratorios y centro de conocimiento.
- Clúster Edge operativo y canal de telemetría real con evidencia persistida.
- Servicio de IA desacoplado, con contratos de inferencia y gobernanza de modelos.
- Documentación técnica canónica: `MASTERDOC.md`, `API_REFERENCE.md`, guías de despliegue y continuidad.
- Evidencia SENA: proyecto formativo, evidencias y presentación.
- Backlog de Fase 9 con al menos un MVP aprobado tras el cierre de Fases 7 y 8.

### 4.3 Defensa técnica

- Demo en vivo del recorrido señal → laboratorio → IA → evidencia → conocimiento.
- Decisiones arquitectónicas explicadas con sus alternativas descartadas.
- Métricas verificables de M1 y M2, incluida la razón por la que M2 no fue promovido.
- Evidencia de que cada cambio preserva la funcionalidad construida con anterioridad.

---

## 5. Gobernanza y continuidad

- `docs/` es la fuente única de verdad; este Plan Maestro enlaza los documentos canónicos en lugar de duplicarlos.
- Los cambios son quirúrgicos e incrementales; la documentación histórica se conserva con su contexto.
- Un aviso de «documento superado» se resuelve migrando la definición al documento canónico y eliminando la duplicidad, no repitiendo el aviso.
- El responsable del plan es Bernardo Adolfo Gómez Montoya. Canal de incidencias: GitHub Issues · badolfogm@gmail.com.

## 6. Referencias esenciales

| Documento | Propósito |
|---|---|
| [Identidad del ecosistema](ECOSYSTEM_IDENTITY.md) | Definición canónica de SIGC&T Rural y EIARC |
| [MASTERDOC](MASTERDOC.md) | Arquitectura y estado técnico detallado |
| [Cierre de gobernanza M1/M2](ai/M1_M2_GOVERNANCE_CLOSURE_REPORT.md) | Acta de baseline, challenger y no promoción |
| [Gobernanza del dataset acústico](AI_ACOUSTIC_DATASET_GOVERNANCE_V1.md) | Esquema, gates y separación de capas `REF` / `C0` |
| [Índice UBTN](UBTN/UBTN_INDEX.md) | Entrada a la familia documental de Fase 9 |
| [API Reference](API_REFERENCE.md) | Contratos de la API del sistema |
| [README](../README.md) | Introducción y puesta en marcha |

---

**SIGC&T Rural · Plan Maestro v8.6 consolidada · Revisión 2026-11-23**

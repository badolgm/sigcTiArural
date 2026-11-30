# 📘 MASTERDOC v8 - SIGC&T RURAL / EIARC
## Registro Técnico Profundo y Archivo de Arquitectura

**Sistema Integrado de Gestión del Conocimiento y Tecnología Rural**

---

## 📋 Información del Documento

| Campo | Valor |
|-------|-------|
| **Versión** | 8.7 (UBTN — MISIÓN CRÍTICA + Refactorización Global U0.5 + Preservación y Expansión + Transición a la Dashboard Ganadora + U1 — Bloqueantes Resueltos y Bootstrap) |
| **Fecha Creación** | 24 de Enero 2026 |
| **Última Actualización** | 14 de Septiembre 2026 |
| **Autor Principal** | Bernardo Adolfo Gómez Montoya |
| **Institución** | SENA - Tecnología en ADSO |
| **Estado** | Documento Vivo - Registro Técnico y Archivo Histórico |
| **Clasificación** | Técnico - Académico - Open Source |
| **Licencia** | MIT License |

---

## 📑 Tabla de Contenidos

0. [Ficha del Documento y Alcance Explícito](#0-ficha-del-documento-y-alcance-explícito)
1. [Arquitectura Hexagonal — Estado Verificado](#1-arquitectura-hexagonal--estado-verificado)
2. [Decisiones Arquitectónicas y su Justificación](#2-decisiones-arquitectónicas-y-su-justificación)
3. [Modelo de Dominio EIARC (Planificado)](#3-modelo-de-dominio-eiarc-planificado)
4. [Checklist de Validaciones Críticas Pendientes](#4-checklist-de-validaciones-críticas-pendientes)
5. [Bitácora de Intervenciones Técnicas — Archivo Histórico](#5-bitácora-de-intervenciones-técnicas--archivo-histórico)
6. [Apéndice A: Enlaces y Referencias](#apéndice-a-enlaces-y-referencias)

---

## 0. Ficha del Documento y Alcance Explícito

### Changelog v7.2 → v8

La versión 7.2 de este documento incluía una Tabla de Contenidos Maestra que prometía nueve secciones en el Volumen I, tres partes completas en el Volumen II, tres partes en el Volumen III y cuatro apéndices. Una auditoría documental determinó que la mayoría de esas entradas nunca tuvieron cuerpo real: la propia v7.2 ya advertía esto en una nota de continuidad ("no todas las secciones listadas han sido desarrolladas... esta guía no rellena esas secciones con contenido inventado"), pero la Tabla de Contenidos nunca se ajustó para reflejarlo, dejando enlaces internos rotos.

**v8 resuelve esa brecha por retiro, no por relleno.** Se redefine el alcance documental de MASTERDOC: deja de intentar ser un documento enciclopédico único y pasa a ser el **registro técnico profundo y archivo histórico** del proyecto, complementario a `README.md`, `SIGCT_RURAL_SYSTEM_BOOT.md` y `PLAN_MAESTRO.md`, que ya cubren — con menos ambigüedad — todo lo que las secciones vacías de v7.2 prometían.

Se retiran de la Tabla de Contenidos: la Visión/Misión/Objetivos, el Impacto Social y ODS, los Actores y Roles, el Modelo C4, el Stack Tecnológico y las Decisiones Arquitectónicas genéricas (antiguas Secciones 3-8), el Volumen II completo de Base de Datos/Docker/Inteligencia Artificial, la Parte 6 de Laboratorios Técnicos y la Parte 8 de Gestión del Proyecto del Volumen III, y los Apéndices A, B y D en su forma anterior. Ninguno de estos retiros elimina contenido que existiera — elimina promesas de la Tabla de Contenidos que nunca se cumplieron.

Se conserva íntegramente: la Arquitectura Hexagonal verificada (antigua Sección 9), el Modelo de Dominio EIARC planificado (antiguas 9.2-9.3), el Checklist de Validaciones Críticas (antigua 9.4), y la totalidad de la Bitácora de Intervenciones Técnicas (antigua Sección 2), sin editar su contenido.

### Identidad del Proyecto

SIGC&T Rural es una plataforma web híbrida Cloud/Edge de código abierto que integra Internet de las Cosas (IoT), Inteligencia Artificial y educación técnica para impulsar la agricultura sostenible y la inclusión tecnológica en zonas rurales de Colombia.

### Qué Cubre Este Documento — y Qué No

| Tema | Fuente de verdad |
|---|---|
| Entrada pública, instalación, stack tecnológico, estado operativo resumido | [`README.md`](../README.md) |
| Gobernanza de continuidad, incidentes abiertos/resueltos, orden de lectura obligatorio | [`SIGCT_RURAL_SYSTEM_BOOT.md`](../SIGCT_RURAL_SYSTEM_BOOT.md) |
| Roadmap por fases, criterios de aceptación, seguimiento de progreso | [`PLAN_MAESTRO.md`](PLAN_MAESTRO.md) |
| EIARC como marco arquitectónico y de gobernanza (contextos delimitados) | [`docs/eiarc/`](eiarc/) |
| **Arquitectura hexagonal en profundidad, decisiones arquitectónicas justificadas, modelo de dominio técnico de la expansión EIARC, checklist de validaciones críticas, archivo histórico de intervenciones** | **Este documento (MASTERDOC v8)** |

### Evolución de Alcance: Ecosistema EIARC

El proyecto documenta una evolución conceptual hacia **EIARC**, usada en la documentación del proyecto con dos significados que deben leerse por separado: como marco arquitectónico y de gobernanza (`docs/eiarc/`, contextos delimitados, contratos semánticos), y como visión futura de expansión productiva — telemetría veterinaria multiespecie, apicultura, piscicultura y una plataforma educativa ampliada — formalizada como **Fase 9 (planificada, no iniciada)** en `PLAN_MAESTRO.md`. Su fundamentación de modelo de negocio se documenta por separado en *EIARC_Documento_Maestro_Modelo_Negocio.pdf* — **documento no disponible en este repositorio**. El detalle de dominio técnico correspondiente se documenta en la Sección 3 de este MASTERDOC, marcado como planificado.

---

## 1. Arquitectura Hexagonal — Estado Verificado

El proyecto atraviesa una migración activa hacia **Modular Monolith con límites hexagonales por bounded context**. A la fecha (2026-07-04) coexisten tres capas de implementación en el backend, resultado de sucesivas iteraciones del Strangler Fig Pattern. Esta sección documenta el estado real verificado, no un objetivo aspiracional.

### 1.1 Estado real verificado — tres capas coexistentes

| Capa | Ubicación | Estado | Rol |
|---|---|---|---|
| **Legacy (V1)** | `api/views.py`, `api/models.py` | Activa, sin instrumentar | ViewSets acoplados directo al ORM. Endpoints: `/api/telemetry/history/`, `RobotViewSet`, etc. |
| **V2 (Strangler Fig, mayo 2026)** | `api/logic/{domain,ports,adapters}/` | Activa, **en proceso de deprecación** | Strategy + Factory para los 4 laboratorios. Adaptador `DjangoRepository` instrumentado con decorador `@deprecated_legacy` (`obtener_por_id`, `guardar`, `listar_todos`) desde 2026-07-04 — dispara `DeprecationWarning` en cada invocación, verificado por test. |
| **V3 (Hexagonal estricta, recuperada 2026-07-03)** | `core/domain/`, `core/ports/`, `infrastructure/`, `interfaces/` | Activa, expuesta en `/api/v3/*` | Dominio sin dependencias de Django. Inyección de dependencias vía `infrastructure/config/dependencies.py`. Endpoints `TelemetryHistoryV3View`, `AICropAdviceV3View`, y desde **F1 (2026-09-21, commit `941a55d`) `TelemetryIngestV3View` (`POST /api/v3/telemetry/readings/`) — primer endpoint de ingesta real de `SensorReading`** con `source_mode:"live"`. Los tres con fallback silencioso a V2 si el import de `core`/`infrastructure` falla (deuda técnica pendiente: el fallback oculta errores reales de configuración, no solo ausencia del módulo). |
| **Contextos DDD sobre Shared Kernel (auditoría 2026-10)** | `contexts/{telemetry,labs}/`, `shared_kernel/event_bus/` | Parcial, **materializándose** | Bounded Contexts reales en disco (`contexts/telemetry`, `contexts/labs`) sobre un Shared Kernel: **EventBus** (`EventBusPort` + `InMemoryEventBus`) + `LabSignal`. El composition root `src/backend/sigct_backend/wiring.py` cablea `sensor_reading` (Telemetry→Labs) por Pub/Sub — aunque `wire_all()` aún **no se invoca en el arranque de Django**. Mapas: `docs/eiarc/03_DIAGRAMS/SIGCT_RURAL_CONTEXT_MAP_AS_IS.mmd`. Deuda registrada: dependencia invertida `contexts/labs → api.logic` (import muerto, ver `docs/R1_DEPENDENCY_INVERSION_AUDIT.md`). |

`urls.py` expone simultáneamente V1, V2 y V3. No hay fecha de remoción fijada para V1 y V2 — pendiente definir en el plan de migración (ver `HEXAGONAL_REFACTOR_PLAN.md`).

### 📐 Diagrama de Arquitectura (AS-IS — V1/V2/V3 + Contextos DDD)

> Estado real verificado, no objetivo. `api/views.py` expone las tres capas en paralelo. El núcleo DDD materializado son los **`contexts/{telemetry,labs}`** sobre el **`shared_kernel/event_bus`** (**EventBus** Pub/Sub), cableado por el composition root `sigct_backend/wiring.py`. Mapas completos: `docs/eiarc/03_DIAGRAMS/SIGCT_RURAL_CONTEXT_MAP_AS_IS.mmd`.

```mermaid
graph TD
    subgraph "Adaptadores de Entrada"
        UI[React Frontend] -->|HTTP/REST| VIEWS[Django api/views.py]
    end

    subgraph "Legacy (coexisten)"
        UI -->|"V1: ORM directo"| ORM[(api/models.py)]
        UI -->|"V2: en deprecación"| LOGIC[api/logic — LaboratorioService]
    end

    subgraph "V3 (capa de transición — core)"
        UI -->|HTTP/REST /api/v3/*| API_V3[Django Views V3]
        API_V3 --> PORT_REPO[SensorReadingRepositoryPort]
        API_V3 --> PORT_AI[AIServicePort]
        API_V3 --> PORT_NOTIF[NotificationPort]
        API_V3 --> DB_ADAPTER[DjangoSensorReadingRepository]
        API_V3 --> AI_ADAPTER[FastAPI_AIAdapter]
        PORT_REPO -.-> DOMAIN_LOGIC[LabService]
        DOMAIN_LOGIC --> STRATEGY[Patrón Strategy]
    end

    subgraph "Contextos DDD + Shared Kernel (núcleo real en materialización)"
        TEL[contexts/telemetry] -->|"publica sensor_reading (LabSignal)"| BUS[[EventBus - shared_kernel/event_bus]]
        BUS -->|"notifica"| LAB[contexts/labs - OnSensorReadingHandler]
        WIRE[sigct_backend/wiring.py - wire_all] -->|"subscribe"| BUS
    end

    style BUS fill:#ddf,stroke:#009,stroke-width:3px
    style LAB fill:#dfd,stroke:#090,stroke-width:2px
    style TEL fill:#dfd,stroke:#090,stroke-width:2px
```

### 📂 Estructura del código (backend)

| Capa | Ubicación V3 (objetivo actual) | Ubicación V2 (legacy en deprecación) |
| :--- | :--- | :--- |
| **Dominio** | `core/domain/` — entities, value_objects, strategies, factories, exceptions | `api/logic/domain/` |
| **Puertos** | `core/ports/` — repositories, services | `api/logic/ports/` |
| **Adaptadores** | `infrastructure/persistence/`, `infrastructure/external/` | `api/logic/adapters/` |
| **Composition Root** | `infrastructure/config/dependencies.py` | Instanciación manual en `views.py` |

### 🛡️ Red de seguridad (tests)

**58 tests identificados** (`pytest tests/ -q --collect-only` desde `src/backend/`), cubriendo dominio (factories, services, strategies) e infraestructura (`test_persistence_infra.py`, `test_adapters_infra.py`). De estos, **56 verificados como pasando en entorno sin infraestructura adicional**; **2 dependen de una conexión activa a PostgreSQL** (`test_django_repository_guardar_y_obtener`, `test_django_repository_listar_todos` en `test_persistence_infra.py`) y no se ejecutan como test de dominio puro — son test de integración real, no mockeado. Ver `CONTINUITY_RUNBOOK.md` para variables de entorno de conexión.

> **ACTUALIZACIÓN F1 (2026-09-21, STATE SYNCHRONIZATION):** la suite backend quedó verificada **60/60** tras F1 (17 tests nuevos de caracterización del adaptador `TelemetryIngestV3View` en `src/backend/tests/api/test_telemetry_ingest_v3_view.py`, sin roturas en `pytest tests/contexts/telemetry tests/api -q`). Detalle en `SIGCTIARURAL_F1_FIRST_REAL_SENSOR.md` y `SIGCTIARURAL_F1_PRECOMMIT_REVIEW.md`. Los conteos históricos de esta sección se conservan arriba como registro.

### 1.2 Arquitectura objetivo actual (Declaración de dirección técnica — 2026-07-04)

El rediseño actual del proyecto se orienta a un **Modular Monolith** con límites hexagonales por bounded context, manteniendo un único proceso de ejecución central en Django para los contextos que comparten runtime y base de datos, mientras se preservan fronteras físicas reales para componentes con ciclo de vida independiente.

#### Regla de diseño adoptada
- Los bounded contexts del negocio se organizan como hexágonos autónomos, cada uno con su propio dominio, puertos, aplicación e infraestructura.
- Los contextos principales son: laboratorios, telemetría, IA, cursos y contenido académico, usuarios y administración.
- Todos estos contextos se despliegan en el mismo proceso Django, salvo los servicios que ya tienen frontera física y ciclo de despliegue propio, como el servicio de IA en FastAPI + TensorFlow.
- El servicio de IA se mantiene como runtime independiente porque ya opera con un ciclo de vida y dependencias distintas, mientras el resto del sistema conserva una separación lógica y modular de responsabilidades.

**Estado de la migración (actualizado tras la auditoría arquitectónica 2026-10):** rama `feature/refactor-modular-contexts` creada. Decisión de estructura tomada (`contexts/{labs,telemetry,ai_advisory,identity}/`). **`contexts/telemetry` y `contexts/labs` ya están materializadas como carpetas** y existe `shared_kernel/event_bus` (`EventBusPort` + `InMemoryEventBus`), con `sensor_reading` (Telemetry→Labs) cableado vía eventos en `src/backend/sigct_backend/wiring.py`. El trabajo de instrumentación `@deprecated` de V2 (Strangler Fig) continúa en paralelo. Deuda registrada: la arista `contexts/labs → api.logic` es una **dependencia invertida con import muerto** (ver `docs/R1_DEPENDENCY_INVERSION_AUDIT.md`); el resto de la reconciliación AS-IS vive en `docs/SIGCTIARURAL_ARCHITECTURE_RECONCILIATION_AUDIT.md` y `docs/REAL_ARCHITECTURE_REPORT.md`.

---

## 2. Decisiones Arquitectónicas y su Justificación

Esta sección documenta únicamente decisiones con fuente trazable — a la bitácora histórica (Sección 5), a `HEXAGONAL_REFACTOR_PLAN.md`, a `SIGCT_RURAL_SYSTEM_BOOT.md`, o a verificación directa de código. No contiene narrativa retrospectiva sin respaldo documental.

### 2.1 Migración de MySQL a PostgreSQL 15

**Decisión:** migrar el motor de base de datos de MySQL a PostgreSQL 15.

**Fuente:** Bitácora histórica, entrada "18 de Enero 2026 | 17:45 PM - 19:45 PM — 🔴 DECISIÓN ARQUITECTÓNICA MAYOR" (ver Sección 5).

**Justificación documentada:** tabla comparativa por criterio — integridad referencial (DEFERRABLE), tipos de datos avanzados (JSONB, Arrays, UUID), compatibilidad con Django, soporte de ventanas y CTEs, búsqueda de texto completo (tsvector + GIN), licencia tipo MIT frente a GPL dual, y calidad de documentación — con PostgreSQL como ganador en los siete criterios evaluados.

**Verificación en código:** `docker-compose.yml` usa `postgres:15-alpine`; `src/backend/sigct_backend/settings.py` implementa lógica dual (`dj_database_url` para Docker, configuración explícita para entorno local).

### 2.2 El servicio de IA permanece como runtime independiente

**Decisión:** el microservicio de IA (FastAPI + TensorFlow) no se integra al monolito modular Django; conserva despliegue y ciclo de vida propios.

**Fuente:** `HEXAGONAL_REFACTOR_PLAN.md` ("La excepción técnica son los servicios con frontera física real y ciclo de vida independiente, como el servicio de IA...") y Sección 1.2 de este documento ("El servicio de IA se mantiene como runtime independiente porque ya opera con un ciclo de vida y dependencias distintas").

**Justificación documentada:** esta división permite mantener coherencia y seguridad en la refactorización sin convertir el proyecto en un sistema distribuido prematuramente.

**Verificación en código:** `src/ai_models/` mantiene `requirements.txt` y despliegue Docker propios, separados de `src/backend/`.

### 2.3 No iniciar la Fase 9 (expansión EIARC) antes de completar las Fases 0-8

**Decisión:** la expansión de dominio EIARC (apicultura, piscicultura, ganadería/avicultura, invernaderos) no debe comenzar antes de cerrar el refactor hexagonal actual.

**Fuente:** `HEXAGONAL_REFACTOR_PLAN.md` ("no debe iniciarse antes de completar las Fases 0-8 descritas aquí") y `SIGCT_RURAL_SYSTEM_BOOT.md` §13 (regla de secuenciación de la próxima acción obligatoria).

**Verificación documental:** `PLAN_MAESTRO.md` mantiene la Fase 9 marcada "Planificada — 0% de avance".

### 2.4 Instrumentación de `DjangoRepository` (V2) con decorador `@deprecated_legacy` en vez de eliminación directa

**Decisión:** el adaptador V2 no se elimina de golpe; se instrumenta con un decorador que emite `DeprecationWarning` en cada invocación, manteniendo la funcionalidad mientras se documenta su retiro futuro.

**Fuente:** Sección 1.1 de este documento (estado verificado de las tres capas) — consistente con `HEXAGONAL_REFACTOR_PLAN.md`, tabla de riesgos: "Resistencia a eliminar código legacy → Mitigación: usar 'deprecated' warnings + fecha de remoción clara en comentarios".

**Verificación en código:** confirmado en `src/backend/api/logic/adapters/persistence.py` y `src/backend/utils/deprecation.py`.

### 2.5 Adopción de Strangler Fig Pattern + Branch by Abstraction como metodología de refactorización

**Decisión:** la migración hacia arquitectura hexagonal se ejecuta manteniendo siempre los endpoints y flujos legacy funcionando, introduciendo la nueva implementación "al lado" y migrando consumidores gradualmente.

**Fuente:** `HEXAGONAL_REFACTOR_PLAN.md` §2.1 — "Patrón Principal: Strangler Fig (Higuera Estranguladora) + Branch by Abstraction". Regla explícita: solo se elimina código viejo cuando (1) la cobertura de tests supera un umbral, (2) hay verificación manual de flujos clave, y (3) existe aprobación explícita del usuario.

### 2.6 Mantener `models.py` y las migraciones dentro de una app Django

**Decisión:** no extraer los modelos de persistencia fuera del framework Django, pese a la migración hacia un núcleo de dominio sin dependencias de Django.

**Fuente:** `HEXAGONAL_REFACTOR_PLAN.md`, "Decisión clave sobre Models" — "Mantener `models.py` + migraciones dentro de una app Django (`api` o `infrastructure_django`) porque Django lo exige para `makemigrations`/admin. Los mappers viven en `infrastructure/persistence/django/`."

### 2.7 Principios obligatorios de la refactorización

**Fuente:** `HEXAGONAL_REFACTOR_PLAN.md` §2.2. Diez principios adoptados como reglas de gobernanza técnica del proceso de migración:

1. Zero Downtime Funcional — cada fase debe permitir `docker-compose up --build` con el sistema usable.
2. Python puro en el hexágono — `domain/` y `application/` nunca importan Django, FastAPI, React ni librerías HTTP.
3. Puertos primero — definir contratos antes de implementar adaptadores.
4. Inyección de dependencias explícita, con composition root en el shell.
5. Testabilidad como primera clase — el dominio debe testearse con `pytest` sin settings de Django ni base de datos.
6. Documentación como código — cada fase actualiza la bitácora y las secciones de estado de este documento.
7. Una rama Git por cambio importante.
8. Cambios pequeños y verificables — nunca "big bang".
9. Verificación obligatoria por fase (build, curl a endpoints legacy y nuevos, ejercitar frontend, revisión de logs).
10. Precaución extrema en comandos — mostrar el comando exacto, backups de base de datos antes de migraciones estructurales.

### 2.8 Definición de contextos delimitados por dominio de negocio

**Decisión:** los bounded contexts del negocio se organizan como hexágonos autónomos: laboratorios, telemetría, IA, cursos y contenido académico, usuarios y administración.

**Fuente:** Sección 1.2 de este documento ("Regla de diseño adoptada") y `HEXAGONAL_REFACTOR_PLAN.md` §2.3 (estructura objetivo `core/{domain,application,ports}`, `infrastructure/`, `interfaces/web/`).

### 2.9 `schema_postgresql.sql` no es fuente única de verdad del esquema

**Decisión:** el esquema de base de datos se gobierna por `src/backend/api/migrations/` y `models.py`; el archivo `schema_postgresql.sql` en la raíz del repositorio se conserva solo como referencia histórica.

**Fuente:** `SIGCT_RURAL_SYSTEM_BOOT.md` §18, regla 4.

---

> **⚠️ DOCUMENTO SUPERADO (20-jul-2026):** La definición de EIARC en este documento fue reemplazada por la identidad canónica vigente. Ver `docs/ECOSYSTEM_IDENTITY.md`. Este documento se conserva como referencia histórica, no como fuente de verdad.

## 3. Modelo de Dominio EIARC (Planificado)

### 3.1 Vista Ampliada del Diagrama Hexagonal — Ecosistema EIARC (Planificado)

**Estado: planificado, no construido.** Este diagrama complementa (no reemplaza) el diagrama V3 de la Sección 1. Mientras el diagrama de la Sección 1 refleja los puertos genéricos ya implementados (`SensorReadingRepositoryPort`, `AIServicePort`, `NotificationPort`), esta vista nombra los adaptadores concretos que corresponden a la expansión de dominio EIARC (Fase 9 de `PLAN_MAESTRO.md`). De los adaptadores nombrados abajo, **solo están construidos hoy**: React + Three.js (UI), Endpoints API REST/Django, PostgreSQL 15, y el microservicio FastAPI/TensorFlow (para diagnóstico de plantas). **Los adaptadores MQTT/LoRaWAN, WebSockets de telemetría en tiempo real, notificaciones FCM, y el mecanismo de autenticación (JWT u otro, aún por definir) son planificados**, no operativos.

```mermaid
graph LR
    subgraph Capa_Infraestructura_Driving [Adaptadores Primarios - Entrada]
        UI[App Móvil / Web React + Three.js]
        REST[Endpoints API REST / Django]
        WS[WebSockets - Telemetría Real-time — planificado]
        Auth[Autenticación — mecanismo por definir, planificado]
    end

    subgraph Puertos_Entrada [Puertos driving]
        IPort((Input Port))
    end

    subgraph Dominio_Core [NÚCLEO DEL DOMINIO - Lógica Pura]
        direction TB
        subgraph Reglas_Negocio [Entidades y Value Objects]
            Bio[Lógica Biológica: Rumia/Celo — planificado, ver 3.2]
            Clin[Reglas Clínicas: Patologías — planificado, ver 3.2]
        end
        subgraph Patrones_Diseño [Patrones]
            Fact[LaboratorioStrategyFactory]
            Strat[Estrategias: Robótica/Agri/Telecom/Electrónica]
        end
        AI_Borde[IA de Borde: Edge AI]
    end

    subgraph Puertos_Salida [Puertos driven]
        PPort((Persistence Port))
        AIP((AI Port))
        NPort((Notification Port))
    end

    subgraph Capa_Infraestructura_Driven [Adaptadores Secundarios - Salida]
        DB[(PostgreSQL 15 - JSONB)]
        FastAPI[Microservicio IA - FastAPI/TensorFlow]
        MQTT[Protocolos: MQTT / LoRaWAN — planificado]
        FCM[Notificaciones: FCM / Alertas — planificado]
    end

    UI --> REST
    REST --> IPort
    WS --> IPort
    MQTT --> IPort

    IPort --> AI_Borde
    AI_Borde --> Reglas_Negocio
    Reglas_Negocio --> Fact
    Fact --> Strat

    Strat --> PPort
    Strat --> AIP
    Strat --> NPort

    PPort --> DB
    AIP --> FastAPI
    NPort --> FCM

    style Dominio_Core fill:#d4edda,stroke:#28a745,stroke-width:2px
    style Puertos_Entrada fill:#fff3cd,stroke:#ffc107,stroke-width:2px
    style Puertos_Salida fill:#fff3cd,stroke:#ffc107,stroke-width:2px
    style Capa_Infraestructura_Driving fill:#d1ecf1,stroke:#0c5460
    style Capa_Infraestructura_Driven fill:#d1ecf1,stroke:#0c5460
```

**Validación de la diagramación (criterios de diseño):**
- **Desacoplamiento:** la lógica biológica y las reglas clínicas residirían en el Dominio, protegidas por puertos — ningún adaptador (MQTT, FCM, PostgreSQL) es conocido directamente por el dominio.
- **Extensibilidad vía `LaboratorioStrategyFactory`:** el mismo mecanismo que hoy registra las estrategias de Robótica/Agricultura/Telecomunicaciones/Electrónica sería el punto de extensión para las nuevas líneas de producción EIARC (Sección 3.2 y Fase 9 de `PLAN_MAESTRO.md`), sin modificar las estrategias existentes.
- **Economía circular / hardware agnóstico:** el Input Port está diseñado para que un sensor antiguo (vía adaptador simple) y un sensor LoRaWAN de última generación entreguen datos al dominio de forma indistinguible, siempre que ambos se traduzcan al mismo contrato de puerto.

### 3.2 Modelo de Dominio: Telemetría Veterinaria Multiespecie (Planificado — Fase 9)

**Estado: planificado, no implementado.** Esta subsección documenta las reglas de dominio propuestas para la línea de Ganadería/Avicultura de la Fase 9 (ver también `PLAN_MAESTRO.md`, Sección 9.2), a nivel de Entidades y Value Objects del contexto `labs`. Se registra aquí como especificación técnica de referencia, no como funcionalidad ya construida.

**Bovinos (vacas):**
- Variable de entrada: acelerometría tridimensional capturada por collar sensórico.
- Regla de dominio propuesta: una caída del índice de rumia por debajo de un umbral (`R_t < α`, con `α` a calibrar con datos propios) dispara una alerta de morbilidad o mastitis subclínica.
- Un incremento sostenido de actividad física, analizado por ventanas de tiempo, es la señal propuesta para la predicción del ciclo estral (celo).

**Porcinos y ovinos:**
- Variable de entrada: monitoreo térmico continuo (arete o dispositivo RFID activo).
- Regla de dominio propuesta: detección de picos febriles sostenidos como indicador temprano de enfermedad.
- Función complementaria: geofencing (cercas virtuales) para alertar dispersión del rebaño fuera de una zona segura (riesgo de depredadores o sustracción).

**Caninos (trabajo o compañía):**
- Variable de entrada: señales de micro-movimiento.
- Regla de dominio propuesta: filtrado pasa-banda para aislar frecuencias características de rascado repetitivo o sacudidas de cabeza, como indicador predictivo de dermatitis parasitaria u otitis.

**Nota de rigor técnico:** ninguno de los umbrales o parámetros anteriores (`α`, rangos térmicos exactos, frecuencias de filtrado) está calibrado con datos reales todavía. Antes de implementar estas reglas como código de dominio, la Fase 9 exige investigar y documentar rangos fisiológicos normales por especie (ver `PLAN_MAESTRO.md`, tarea 9.2), y comenzar con un único MVP de una sola variable validada end-to-end antes de generalizar.

### 3.3 UBTN — Universal Biological Telemetry Node (Planificado — Fase 9, sin implementación)

**Estado: planificado/no implementado — análisis arquitectónico, diseño cerrado y auditoría crítica completados el 2026-09-13 en la rama `feature/ubtn-biological-telemetry`, sin código nuevo.**

La línea de telemetría biológica del ecosistema se formaliza como **UBTN (Universal Biological Telemetry Node)**: collares inteligentes, wearables veterinarios, sensores biométricos (ADS1292R-ECG, MAX30102-PPG, MPU6050-IMU sobre ESP32) y futuros dispositivos biométricos que publican señales vitales por MQTT hacia BBB-01 (gateway edge) y de allí al backend.

**Decisión arquitectónica clave:** se diseña el subdominio DDD **`BiologicalTelemetry`** como bounded context **hermano** del Telemetry Context, **sin modificar `SensorReading` ni `RobotTelemetry`** y **sin romper la señal `sensor_reading`** del `EventBusPort`. Se publica un `signal_type` nuevo (`biological_reading`), se declaran puertos propios (`BiologicalReadingRepositoryPort`, `BiologicalNodeRepositoryPort`, `BioAlertPort`) y se conservan intactos V1/V2/V3 y `wiring.py`.

Documentos de referencia (diseño, no implementación):

- [`docs/UBTN_INDEX.md`](UBTN_INDEX.md) — índice general de la familia UBTN (26 documentos, entrada recomendada).
- [`docs/UBTN_ARCHITECTURE.md`](UBTN_ARCHITECTURE.md) — análisis del contexto telemetry, propuesta DDD completa, investigación de hardware (ESP32/ADS1292R/MAX30102/MPU6050/MQTT), IA predictiva y ADRs.
- [`docs/UBTN_ROADMAP.md`](UBTN_ROADMAP.md) — fases U0-U7 (U0 cerrada en diseño; U1-U7 planificadas al 0%).
- [`docs/UBTN_BBB_EDGE_GATEWAY.md`](UBTN_BBB_EDGE_GATEWAY.md) — BBB-01 como gateway UBTN (bridge MQTT→HTTPS, store-and-forward, tópicos, seguridad).
- [`docs/UBTN_AUDIT_REVIEW.md`](UBTN_AUDIT_REVIEW.md) — auditoría crítica de la familia (hallazgos A-1..A-8 y estado de reconciliación).

> **Nota de auditoría (2026-09-13):** la familia UBTN fue auditada críticamente (hallazgos A-1..A-8). Los hallazgos altos A-1 y A-2 quedaron reconciliados; A-7 (variable del MVP: temperatura del set actual vs NTC) queda como **deuda abierta** que debe resolverse antes de comprar hardware del prototipo en U5/U7.

**Restricciones de gobernanza:** la implementación (Fases U1+) queda subordinada al cierre de las Fases 7-8 del `PLAN_MAESTRO.md` y al criterio de un único MVP de una variable vital (recomendado: temperatura corporal — variable en revisión por hallazgo A-7) antes de escalar.

> **`supersedes` (2026-11-29, ratificación ejecutiva de Bernardo):** las notas de 2026-09-13 precedentes se conservan como snapshots históricos y quedan **supersedidas**: A-7 está ratificada a favor de `BODY_TEMP` / `DS18B20`, Fases 7/8 están cerradas por acta gobernada y el gate `U1` está en `GO` condicionado a `U1.0`. El detalle del acta y de la Fase 9 habilitada se registra en la bitácora de este mismo documento bajo la fecha 2026-11-29. UBTN continúa `DISENO` hasta compra, montaje y evidencia de 3 jornadas.

---

## 4. Checklist de Validaciones Críticas Pendientes

Validaciones pendientes de confirmar sobre la implementación actual, identificadas como puntos de riesgo técnico real (no relacionadas con la expansión EIARC, sino con el estado presente del sistema):

- [ ] **Normalización de IA:** confirmar que tanto el entrenamiento del modelo como el adaptador de inferencia usan exactamente el mismo escalado de imagen (por ejemplo, `(arr / 127.5) - 1.0`). Un desajuste entre entrenamiento e inferencia invalida la precisión reportada del modelo sin que el sistema lo reporte como error.
- [ ] **Seguridad de `.gitignore`:** confirmar que las carpetas `/data/` y `/backups/` en la raíz del repositorio permanezcan ignoradas (protegidas), mientras que `src/frontend/src/data/lab-data.js` se mantenga correctamente rastreado por Git (ver el incidente de "Pantalla Blanca" documentado en la Sección 28 de la Bitácora Histórica, Sección 5, causado por una regla de `.gitignore` no anclada a la raíz).
- [ ] **Persistencia JSONB:** confirmar que el adaptador de PostgreSQL efectivamente use el tipo `JSONB` (y no `TEXT` o `VARCHAR`) para los metadatos variables de sensores IoT, de forma que el esquema no se corrompa al agregar nuevos campos por sensor.

#### Principio operativo de seguridad
- La refactorización debe ser incremental, quirúrgica y verificable.
- No se eliminan líneas de documentación histórica; se conservan bitácoras con fecha, hora, resultado, causa y observaciones.
- La documentación funciona como mapa de continuidad para que el proyecto pueda retomar el proceso sin perder contexto.

---

## 5. Bitácora de Intervenciones Técnicas — Archivo Histórico

> **Nota de reencuadre (v8):** esta sección se conserva íntegra respecto a v7.2, sin editar ni resumir su contenido, en cumplimiento del principio operativo de seguridad de la Sección 4. Cubre el período Noviembre 2025 – Enero 2026. La numeración interna de entradas (incluida la referencia "Sección 28" usada en el Checklist de la Sección 4) se conserva sin alterar para no romper esa referencia cruzada. Para el estado operativo posterior a enero de 2026, ver `SIGCT_RURAL_SYSTEM_BOOT.md`.
>
> **Nota aclaratoria sobre contenido histórico:** las entradas a continuación se conservan literalmente, tal como fueron registradas en su momento. Pueden contener terminología, banderas de configuración o afirmaciones (por ejemplo, nombres de rutas, variables de entorno o decisiones puntuales) propias de la fecha en que fueron capturadas, que no necesariamente reflejan el estado actual del sistema descrito en las Secciones 1-4 de este documento. Ante cualquier discrepancia entre esta bitácora y el estado actual, prevalece lo documentado en las Secciones 1-4 y en `SIGCT_RURAL_SYSTEM_BOOT.md`.

### 5.1 Línea de Tiempo General

```
2025-11-02 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 2026-05-23

   NOV        DIC        ENE-16    ENE-24    FEB-17    MAY-23
    │          │           │         │         │         │
    ▼          ▼           ▼         ▼         ▼         ▼
  Fase 1     Fase 2     Migr.     Robótica   Auditoría  Refact.
  (Arq.)   (Protot.)    SQL       Integr.    IA        Hexagonal
```

### 5.2 Fase 1: Fundamentos y Arquitectura (02-15 Nov 2025)

**Objetivo**: Definir y validar la arquitectura completa del sistema.

#### Hitos Principales
- ✅ Análisis de requisitos SENA
- ✅ Definición de stack tecnológico
- ✅ Desarrollo de MASTERDOC v4.2 (DAS)
- ✅ Diagramas Mermaid (Contexto, Contenedores, Despliegue)
- ✅ Diccionario de Datos completo
- ✅ Aprobación de arquitectura

**Duración**: 2 semanas
**Estado**: ✅ 100% Completado

### 5.3 Fase 2: Prototipo "Hola Mundo" (12-25 Nov 2025)

**Objetivo**: Validar comunicación Backend ↔ Frontend ↔ Edge.

#### Hitos Principales
- ✅ Backend Django inicializado
- ✅ Frontend React con Vite + TailwindCSS
- ✅ Endpoint `/api/health/` funcional
- ✅ Configuración BeagleBone Black (Debian 11)
- ✅ Red local estática configurada

**Duración**: 2 semanas
**Estado**: ✅ 100% Completado

### 5.4 Fase 3: Flujo de Datos Edge-to-Cloud (26 Nov - 09 Dic 2025)

**Objetivo**: Pipeline completo Sensor → BBB → Cloud → Dashboard.

#### Hitos Principales
- ✅ Implementación MQTT (Mosquitto en BBB-01)
- ✅ Script `sensor_reader.py` (BBB-03)
- ✅ Endpoint POST `/api/v1/readings/`
- ✅ Dashboard con gráficos en tiempo real
- ✅ WebSockets (parcial)

**Duración**: 2 semanas
**Estado**: ✅ 100% Completado

### 5.5 Fase 4: Integración de IA (10-31 Dic 2025)

**Objetivo**: Implementar clasificación de enfermedades (Cloud + Edge).

#### Hitos Principales
- ✅ Dataset PlantVillage descargado
- ✅ Notebook EDA y entrenamiento
- ✅ Modelo MobileNetV2 entrenado (92.5% accuracy)
- ✅ Conversión a TensorFlow Lite
- ✅ API Cloud `/api/ia/classify/`
- ✅ API Edge `tflite_api.py` (BBB-02)

**Duración**: 3 semanas
**Estado**: ✅ 100% Completado

---

### 5.6 ENERO 2026 - MES CRÍTICO DE CONSOLIDACIÓN

Este mes marca el punto de inflexión del proyecto, con múltiples intervenciones técnicas que transformaron la arquitectura y estabilizaron el sistema.

---

#### 📅 **16 de Enero 2026 | 10:30 AM**
**Sesión**: Corrección de Dependencias Backend
**Responsable**: Bernardo Gómez + Gemini AI
**Rama**: `rescue/ia-voz-completa`

##### Problema Identificado
```
ModuleNotFoundError: No module named 'dj_database_url'
```

##### Análisis
El archivo `settings.py` intentaba usar `dj_database_url` para configuración dinámica de base de datos, pero la librería no estaba instalada en el entorno virtual.

##### Solución Aplicada

**Paso 1**: Actualizar `src/backend/requirements.txt`

```diff
+# ======================================================
+# Base de Datos y Entorno
+# ======================================================
+dj-database-url  # Para leer config de BD desde URL
+psycopg2-binary  # Driver para PostgreSQL
+python-dotenv    # Para leer variables de entorno desde .env
```

**Paso 2**: Instalar dependencias

```bash
cd src/backend
source venv/bin/activate  # o venv\Scripts\activate en Windows
pip install -r requirements.txt
```

**Resultado**: ✅ Backend funcional, migraciones aplicadas correctamente

##### Lección Aprendida
> "La configuración dinámica de base de datos con `dj_database_url` es esencial para soportar múltiples entornos (local, Docker, producción) sin modificar código."

---

#### 📅 **17 de Enero 2026 | 16:00 PM**
**Sesión**: Análisis y Configuración Docker
**Responsable**: Bernardo Gómez + Gemini AI
**Rama**: `rescue/ia-voz-completa`

##### Problema Identificado
Error al construir contenedores Docker:
```
ERROR: Could not install packages due to an OSError: [Errno 5] Input/output error
target backend: failed to receive status: rpc error: code = Unavailable
```

##### Análisis Técnico

**Causa Raíz**: El archivo `src/backend/requirements.txt` contenía dependencias del servicio de IA (TensorFlow, FastAPI), provocando:
1. Instalación duplicada de librerías pesadas
2. Agotamiento de espacio en disco
3. Colapso del proceso de build

**Diagnóstico de Espacio**:
- Disco virtual Docker (ext4.vhdx): **19 GB consumidos** de 20 GB disponibles
- Contenedores huérfanos: **~5 GB**
- Capas de construcción obsoletas: **~3 GB**

##### Solución Aplicada

**Paso 1**: Limpieza de `requirements.txt`

```bash
# Eliminar TensorFlow y dependencias de IA del backend
# Mantener solo:
Django>=4.2
djangorestframework>=3.14
django-cors-headers>=4.4
dj-database-url
psycopg2-binary
python-dotenv
```

**Paso 2**: Reconstruir contenedores

```bash
docker-compose up -d --build
```

**Resultado**: ✅ Build exitoso, contenedores operativos

---

---

#### 📅 **18 de Enero 2026 | 09:00 AM**
**Sesión**: Auditoría Forense y Saneamiento de .gitignore
**Responsable**: Bernardo Gómez + Gemini AI
**Rama**: `rescue/ia-voz-completa`

##### Problema Identificado

```bash
$ git status
# Salida mostraba cientos de archivos no deseados:
# - node_modules/ (>15,000 archivos)
# - venv/ (>5,000 archivos)
# - __pycache__/ (múltiples carpetas)
# - backups/ (archivos binarios grandes)
# - _local_docs_backup/ (reportes HTML/PDF)
```

##### Análisis
Git estaba rastreando carpetas que nunca deberían estar en el repositorio, causando:
1. Commits lentos (>30 segundos)
2. Repo inflado (>500 MB)
3. Conflictos al hacer merge
4. Push fallidos por tamaño

##### Solución Aplicada

**Paso 1**: Crear `.gitignore` profesional

```bash
# Entornos virtuales Python
venv/
env/
*.pyc
__pycache__/

# Dependencias Node.js
node_modules/
package-lock.json

# Archivos locales
backups/
_local_docs_backup/
*.local
.env

# Archivos temporales
*.tmp
*.log
.DS_Store
```

**Paso 2**: Limpiar índice de Git

```bash
# IMPORTANTE: Este comando NO borra archivos físicos
# Solo los quita del seguimiento de Git
git rm -r --cached .

# Re-añadir archivos respetando el nuevo .gitignore
git add .

# Verificar
git status
```

**Paso 3**: Commit de saneamiento

```bash
git commit -m "infra: saneamiento de repositorio - actualizar .gitignore"
```

**Resultado**:
- ✅ Repositorio reducido de 500 MB a 85 MB
- ✅ Git status limpio
- ✅ Solo archivos fuente rastreados

##### Lección Aprendida
> "Un `.gitignore` bien configurado desde el inicio ahorra horas de limpieza posterior. Las carpetas `node_modules/` y `venv/` NUNCA deben subirse a Git."

---

#### 📅 **18 de Enero 2026 | 13:45 PM**
**Sesión**: Rescate de Infraestructura - Compactación de Disco WSL2
**Responsable**: Bernardo Gómez + Gemini AI
**Rama**: `rescue/ia-voz-completa`
**🔴 SESIÓN CRÍTICA**: Sistema al borde del colapso

##### Problema Identificado

**Error al construir contenedores Docker**:
```
ERROR: No space left on device
docker: Error response from daemon: write /var/lib/docker/...: no space left on device
```

**Diagnóstico de Espacio (Windows Host)**:
```powershell
# Espacio total en C:\
Total: 127 GB
Usado: 108 GB
Libre: 19 GB ❌ CRÍTICO

# Archivo problemático:
C:\Users\bagm2\AppData\Local\Docker\wsl\main\ext4.vhdx
Tamaño: 89.2 GB (de un máximo teórico de 256 GB)
```

##### Análisis Técnico

**¿Por qué el disco virtual WSL2 crece descontroladamente?**

WSL2 utiliza un **disco virtual dinámico** (`ext4.vhdx`) que:
1. ✅ **Crece automáticamente** cuando necesitas espacio
2. ❌ **NO se reduce automáticamente** cuando borras archivos dentro de WSL2
3. 🔴 **Conserva "aire"** (espacio marcado como usado pero vacío)

**Metáfora**: Es como un globo que se infla pero nunca se desinfla solo.

**Impacto**:
- Docker no podía crear nuevas capas para TensorFlow (620 MB)
- Builds fallando a mitad del proceso
- Sistema Windows lento por falta de espacio

##### Solución Aplicada - PARTE A: Limpieza de Docker

**Paso 1**: Eliminar contenedores huérfanos

```bash
# Detener todos los contenedores
docker-compose down

# Limpiar sistema Docker
docker system prune -f
```

**Salida esperada**:
```
Deleted Containers:
sigct_backend_old_1
sigct_frontend_old_1
...
Total reclaimed space: 4.2 GB
```

**Paso 2**: Eliminar capas de construcción obsoletas

```bash
docker builder prune -a -f
```

**Salida esperada**:
```
Deleted build cache:
layer-sha256:abc123...
layer-sha256:def456...
...
Total: 3.8 GB
```

**Resultado Parcial**: ✅ 8 GB liberados dentro de Docker

##### Solución Aplicada - PARTE B: Compactación Física del VHDX

Este es el proceso **crítico** que recupera el espacio real en Windows.

**⚠️ ADVERTENCIA IMPORTANTE**:
Este procedimiento requiere:
1. Cerrar completamente Docker Desktop
2. Apagar WSL2
3. Usar `diskpart` con privilegios de administrador
4. **NO interrumpir el proceso** (puede corromper el disco virtual)

**Paso 1**: Apagar todos los servicios

```bash
# En PowerShell (Administrador)

# Detener Docker Desktop (desde la GUI)
# Esperar a que el ícono desaparezca de la bandeja

# Apagar WSL2
wsl --shutdown

# Verificar que no haya procesos WSL activos
wsl --list --running
# Debe mostrar: "No hay distribuciones en ejecución"
```

**Paso 2**: Usar `diskpart` para compactar

```powershell
# Abrir diskpart
diskpart

# Dentro de diskpart, ejecutar estos comandos:
```

```diskpart
# 1. Seleccionar el disco virtual
select vdisk file="C:\Users\bagm2\AppData\Local\Docker\wsl\main\ext4.vhdx"

# Salida esperada:
# "El archivo de disco virtual se ha seleccionado correctamente."

# 2. Adjuntar en modo solo lectura (para seguridad)
attach vdisk readonly

# Salida esperada:
# "Se adjuntó correctamente el archivo de disco virtual."

# 3. Compactar el disco (ESTE ES EL COMANDO CLAVE)
compact vdisk

# Salida esperada:
# "  0 por ciento completado"
# " 10 por ciento completado"
# " 20 por ciento completado"
# ...
# "100 por ciento completado"
# "Se compactó correctamente el archivo de disco virtual."

# 4. Separar el disco
detach vdisk

# Salida esperada:
# "Se separó correctamente el archivo de disco virtual."

# 5. Salir de diskpart
exit
```

**Tiempo de Ejecución**: ~5-10 minutos (dependiendo del tamaño del VHDX)

**Resultado**:
```
Antes:  ext4.vhdx = 89.2 GB
Después: ext4.vhdx = 76.0 GB
Espacio recuperado: 13.2 GB ✅
```

**Paso 3**: Verificar en Windows

```powershell
# Verificar tamaño del archivo
Get-Item "C:\Users\bagm2\AppData\Local\Docker\wsl\main\ext4.vhdx" | Select-Object Length

# Verificar espacio libre en C:\
Get-PSDrive C
```

**Resultado Final**:
```
Disco C:\
Libre: 19 GB → 32.2 GB ✅ RESPIRO RECUPERADO
```

**Paso 4**: Reiniciar Docker Desktop

```powershell
# Iniciar Docker Desktop desde el menú de Windows
# Esperar a que inicie completamente

# Verificar que funciona
docker --version
docker-compose --version

# Levantar servicios
docker-compose up -d
```

##### Lección Aprendida
> **Comando de Mantenimiento Mensual**:
> ```powershell
> # 1. Apagar WSL2
> wsl --shutdown
> 
> # 2. Compactar (automatizado)
> diskpart
> select vdisk file="C:\Users\bagm2\AppData\Local\Docker\wsl\main\ext4.vhdx"
> attach vdisk readonly
> compact vdisk
> detach vdisk
> exit
> 
> # 3. Reiniciar Docker Desktop
> ```
> 
> "Este procedimiento debería ejecutarse mensualmente o cuando el espacio libre en C:\ sea menor a 20 GB."

---

#### 📅 **18 de Enero 2026 | 14:30 PM**
**Sesión**: Resolución de Conflictos de Red
**Responsable**: Bernardo Gómez + Gemini AI
**Rama**: `rescue/ia-voz-completa`

##### Problema Identificado

```bash
$ docker-compose up -d
Error: port 3306 is already allocated
```

##### Análisis
El puerto `3306` (MySQL estándar) estaba bloqueado por un servicio MySQL nativo instalado directamente en Windows.

**Verificación**:
```powershell
# Ver qué proceso usa el puerto 3306
netstat -ano | findstr :3306

# Salida:
# TCP  0.0.0.0:3306  0.0.0.0:0  LISTENING  4532
```

##### Solución Aplicada

**Opción Elegida**: Re-mapear puerto en Docker

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:15-alpine
    ports:
      - "5432:5432"  # PostgreSQL usa puerto estándar
```

**Nota**: En este punto aún se trabajaba con MySQL, que se cambió a PostgreSQL más tarde. El puerto se mapeó a `3307:3306` temporalmente.

**Resultado**: ✅ Contenedor de base de datos iniciado sin conflictos

---

#### 📅 **18 de Enero 2026 | 17:45 PM - 19:45 PM**
**Sesión**: Migración de MySQL a PostgreSQL
**Responsable**: Bernardo Gómez + Gemini AI
**Rama**: `rescue/ia-voz-completa`
**🔴 DECISIÓN ARQUITECTÓNICA MAYOR**

##### Contexto de la Decisión

**¿Por qué migrar de MySQL a PostgreSQL?**

| Criterio | MySQL | PostgreSQL | Ganador |
|----------|-------|------------|---------|
| **Integridad Referencial** | Básica | Avanzada (DEFERRABLE) | 🟢 PostgreSQL |
| **Tipos de Datos** | Limitados | Extensos (JSONB, Arrays, UUID) | 🟢 PostgreSQL |
| **Compatibilidad Django** | Buena | Excelente | 🟢 PostgreSQL |
| **Ventanas y CTEs** | Limitadas | Completas | 🟢 PostgreSQL |
| **Texto Completo** | FULLTEXT | tsvector + GIN | 🟢 PostgreSQL |
| **Licencia** | GPL (dual) | PostgreSQL License (MIT-like) | 🟢 PostgreSQL |
| **Documentación** | Buena | Excelente | 🟢 PostgreSQL |

**Decisión**: ✅ Migrar a PostgreSQL 15

##### Problemas Encontrados Durante la Migración

**Problema 1**: Error de Timeout en TensorFlow

```
ERROR: ReadTimeoutError during installation of tensorflow==2.15.0
target ai_service: failed to build
```

**Causa**: Paquete TensorFlow pesa 620 MB. El timeout por defecto de `pip` (15s) era insuficiente.

**Solución**:
```dockerfile
# src/ai_models/Dockerfile
RUN pip install --default-timeout=1000 tensorflow>=2.15.0
```

**Problema 2**: Conflicto de dependencias `mysqlclient` en Backend

```
ERROR: Could not find mysqlclient for debian:bullseye
```

**Causa**: El `requirements.txt` aún tenía `mysqlclient` (driver de MySQL).

**Solución**:
```diff
# src/backend/requirements.txt
-mysqlclient      # Driver para MySQL
+psycopg2-binary  # Driver para PostgreSQL
```

##### Proceso de Migración (Paso a Paso)

**Paso 1**: Actualizar `docker-compose.yml`

```yaml
services:
  db:
    image: postgres:15-alpine  # ← Cambio de mysql:8 a postgres:15
    container_name: sigct_db
    environment:
      POSTGRES_DB: sigct_db
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

volumes:
  postgres_data:  # ← Nuevo volumen
```

**Paso 2**: Actualizar `settings.py`

```python
# src/backend/sigct_backend/settings.py
import dj_database_url

# Lógica dual: Docker vs Local
database_url = os.environ.get('DATABASE_URL')

if database_url:
    # Caso A: Docker con PostgreSQL
    DATABASES = {
        'default': dj_database_url.config(
            default=database_url,
            conn_max_age=600,
            conn_health_checks=True,
        )
    }
else:
    # Caso B: Local
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.environ.get('DB_NAME', 'sigct_db'),
            'USER': os.environ.get('DB_USER', 'user'),
            'PASSWORD': os.environ.get('DB_PASSWORD', 'password'),
            'HOST': os.environ.get('DB_HOST', 'localhost'),
            'PORT': os.environ.get('DB_PORT', '5432'),
        }
    }
```

**Paso 3**: Reconstruir contenedores

```bash
# Detener todo
docker-compose down

# Eliminar volumen antiguo de MySQL (si existe)
docker volume rm sigctiArural_mysql_data

# Reconstruir con PostgreSQL
docker-compose up -d --build

# Esperar a que PostgreSQL inicie
docker-compose logs -f db
```

**Salida esperada**:
```
sigct_db  | LOG: database system is ready to accept connections
```

**Paso 4**: Aplicar migraciones

```bash
# Ejecutar migraciones dentro del contenedor
docker-compose exec backend python manage.py migrate

# Salida esperada:
# Running migrations:
#   Applying contenttypes.0001_initial... OK
#   Applying auth.0001_initial... OK
#   Applying admin.0001_initial... OK
#   ...
#   Applying api.0001_initial... OK
```

**Paso 5**: Verificar tablas creadas

```bash
docker exec -it sigct_db psql -U user -d sigct_db -c "\dt"
```

**Salida**:
```
                  List of relations
 Schema |            Name            | Type  | Owner
--------+----------------------------+-------+-------
 public | api_sensorreading          | table | user
 public | auth_group                 | table | user
 public | auth_permission            | table | user
 public | auth_user                  | table | user
 public | django_admin_log           | table | user
 public | django_content_type        | table | user
 public | django_migrations          | table | user
 public | django_session             | table | user
(11 rows)
```

**Resultado Final**: ✅ Migración exitosa a PostgreSQL 15

##### Estado del Sistema Post-Migración

```bash
$ docker-compose ps
NAME                IMAGE                    STATUS
sigct_ai_service    sigctiArural-ai_service  Up 2 hours
sigct_backend       sigctiArural-backend     Up 2 hours
sigct_db            postgres:15-alpine       Up 2 hours
sigct_frontend      sigctiArural-frontend    Up 2 hours
```

**Verificación de Funcionalidad**:
```bash
# Backend
curl http://localhost:8000/api/health/
# {"status": "ok", "database": "connected"}

# Frontend
# Navegador: http://localhost:5173
# ✅ Dashboard carga correctamente

# IA Service
curl http://localhost:8081/health
# {"status": "ready"}
```

##### Lección Aprendida
> "PostgreSQL no es solo 'otra base de datos'. Sus capacidades avanzadas (JSONB, Arrays, Ventanas) son esenciales para análisis de telemetría IoT y futuras features de IA contextual."

---


##  Diario de Trabajo - 2026-01-24

###  Integración y Despliegue de Laboratorios
**Objetivo**: Habilitar visualización de datos de robótica y asegurar persistencia en PostgreSQL.

#### Cambios Realizados
1. **Infraestructura Backend**:
   - Corrección crítica en settings.py: FORCE_SQLITE = False para habilitar PostgreSQL.
   - Diagnóstico y resolución de Connection refused en servicio backend (reinicio y verificación de secuencia de arranque).
   - Verificación de migraciones exitosas en contenedor db.

2. **Frontend React**:
   - Solución a error de compilación: Creación de archivo faltante src/data/lab-data.js.
   - Implementación de sistema de colores neón y categorías de laboratorio para LabCatalog.jsx.
   - Verificación de renderizado en RoboticsLab.jsx con fallback a datos simulados si la API falla.

3. **Verificación**:
   - Pila completa (Full Stack) desplegada y operativa.
   - Servicios accesibles: Frontend (5173), Backend (8000), DB (5432).

#### Próximos Pasos
- Validar flujo de datos real desde Webots a través del endpoint de telemetría.
- Refinar visualización de métricas en tiempo real.

---

#### 📅 **24 de Enero 2026 | 10:45 AM - INCIDENTE CRÍTICO**
**Sesión**: Recuperación de Integridad del Repositorio (.gitignore)
**Responsable**: Bernardo Gómez + Gemini AI
**Rama**: `feature/laboratorios-integracion-2026`

##### 🚨 Problema Crítico Identificado
Se detectó que la carpeta vital `src/frontend/src/data/` (que contiene `lab-data.js`) estaba siendo ignorada por Git de forma silenciosa. Esto causó que el dashboard perdiera las tarjetas de los laboratorios al desplegarse en otros entornos, ya que el archivo de datos no se subía.

**Causa Raíz**:
Una regla en `.gitignore` estaba mal formulada por exceso de celo:
```gitignore
# INCORRECTO:
data/
```
Esta regla es recursiva e ignora **cualquier** carpeta llamada "data" en todo el proyecto, bloqueando inadvertidamente la del frontend.

##### ✅ Solución Aplicada (Recuperación)
Se modificó la regla en `.gitignore` para usar una **ruta absoluta** ("anclada" a la raíz):

```gitignore
# CORRECTO:
/data/
```

**Resultado de la Intervención**:
1.  **Seguridad**: La carpeta pesada de datasets (`/data/` en la raíz) sigue protegida y no se sube.
2.  **Integridad**: La carpeta del frontend (`src/frontend/src/data/`) ahora es rastreada correctamente por Git.
3.  **Corrección**: Se restauró `lab-data.js` al control de versiones.

##### 💡 Lección Aprendida (Para Sección 24)
> "Al configurar `.gitignore`, siempre usar la barra inicial (`/carpeta/`) cuando se quiera ignorar algo solo en la raíz. Omitir la barra hace que la regla sea 'greedy' (codiciosa) y elimine carpetas homónimas en subdirectorios vitales."

#### 📅 **24 de Enero 2026 | 11:30 AM - INTEGRACIÓN ROBÓTICA 3D**
**Sesión**: Implementación de Gemelo Digital (Simulation-First)
**Responsable**: Bernardo Gómez + Gemini AI
**Rama**: `feature/laboratorios-integracion-2026`

##### Logros Técnicos
1. **Recuperación Total del Dashboard**: Se restauraron las 11 categorías de laboratorios y se corrigió el `.gitignore` para prevenir futuras pérdidas.
2. **Simulación Física (`scripts/physics_sim.py`)**: Se creó un generador de telemetría que simula un drone en trayectoria helicoidal, alimentando el backend con datos realistas (Batería, Posición X/Y/Z).
3. **Visualización 3D (Frontend)**: Se integró `Three.js` + `React Three Fiber` en `RoboticsLab.jsx`.
   - Renderizado en tiempo real de la posición del robot.
   - Traza de estela de movimiento.
   - HUD de telemetría.
4. **Despliegue Exitoso**: Contenedor frontend reconstruido con nuevas dependencias y comunicación verificada con Backend.

**Estado**: ✅ Sistema estable y funcional. Visualización 3D operativa.
📓 REGISTRO PARA LA BITÁCORA (INGENIERÍA)
Fecha: 27 de Enero 2026 Proyecto: sigcTiArural Fase: Integración de Laboratorios de Alta Fidelidad.

Análisis Técnico: Se define que la Dashbord de Electrónica debe ser el punto de entrada para el Gemelo Digital Rural.

Entrada: Parámetros físicos (sensores en campo/sliders).

Procesamiento Local: Simulación en tiempo real (Osciloscopio/Canvas).

Procesamiento de IA: Microservicio FastAPI (fastapi_app.py) analizando topología.

Salida/Escalado: Si el análisis requiere cálculo matemático como de potencia o transformada de Fourier compleja,etc,  se habilita el "Bridge" hacia las tarjetas especializadas o motores externos.

Comandos de Control:

Bash
# Sincronización de dependencias para el Hub
npm install zustand lucide-react reactflow

# Verificación de integridad del microservicio IA
curl -X GET http://localhost:8081/health

# Registro de Hito en Git
git commit -m "ARCH: Implementación de arquitectura de tránsito de datos para sigcTiArural"
🚀 PRÓXIMOS PASOS (PLAN DE ACCIÓN)
Unificación de la UI: Reconstruir el return de ElectronicsLab.jsx para que sea el marco maestro (Dashboard) donde las otras 11 tarjetas puedan "conectarse".

Lógica de "Bridge": Programar los botones de "Análisis Superior" para que codifiquen los datos actuales y los envíen a las APIs de matemáticas avanzadas o sitios de ingeniería libre.

Sincronización Masterdoc: Pegar este análisis en el documento para que el equipo (o yo en futuras sesiones) no pierda el contexto de sigcTiArural.

Registro para el MASTERDOC.md (Mantenimiento de sigcTiArural)
Incidencia: El archivo ext4.vhdx de Docker/WSL no reduce su tamaño tras el borrado de imágenes. Ruta detectada: ~/AppData/Local/Docker/wsl/main/ext4.vhdx. Procedimiento: Parada total de instancias WSL2 y ejecución de compact vdisk mediante la utilidad diskpart de Windows. Estado: Infraestructura recuperada para el desarrollo de la Dashboard de Ingeniería.

---

<a name="28-integracion-estado-federado"></a>
#### **28. BITÁCORA DE ACTUALIZACIÓN - INTEGRACIÓN ESTADO FEDERADO (27-28 Enero 2026)**

**Resumen Ejecutivo:**
Se ha completado la transición hacia la **Arquitectura v3.0 (Estado Federado)**, unificando los laboratorios de Electrónica y Matemáticas bajo un sistema de estado global compartido. Se ha resuelto la inestabilidad del frontend (pantalla blanca) y se ha desplegado la primera versión del **Editor de Esquemas de Circuitos**.

**1. Arquitectura "Estado Federado" e Implementación del Bridge**
*   **Concepto:** Se abandonó el modelo de componentes aislados. Ahora, `useLabStore` (Zustand) actúa como la "Constitución" central que sincroniza los datos entre laboratorios.
*   **Mecanismo "Bridge":** 
    *   **Origen:** El usuario configura parámetros o diseña circuitos en el *Laboratorio de Electrónica*.
    *   **Transmisión:** Al pulsar el botón "Lab Matemático", los datos (señales, netlists) se "empaquetan" y envían al Store Global.
    *   **Destino:** El *Laboratorio de Matemáticas* detecta la llegada de datos y activa automáticamente sus paneles de análisis.
*   **Código Clave:**
    ```javascript
    // Sincronización automática en ElectronicsLab
    useEffect(() => {
        setElectronicsSignal({ params: { vinAmp, vinFreq }, signals: { ... } });
    }, [vinAmp, vinFreq]);
    ```

**2. Nuevo Dashboard de Electrónica (`ElectronicsLab.jsx`)**
*   **Estructura Unificada:** Se consolidaron `CircuitCanvas`, `PythonSimPanel` y los nuevos controles en una sola interfaz responsiva (Grid 12 columnas).
*   **Modo Dual:** Se implementó un toggle para cambiar entre:
    *   **📊 SIMULACIÓN:** Visualización en tiempo real con controles deslizantes.
    *   **✏️ DISEÑO (BETA):** Nuevo lienzo interactivo para dibujar diagramas esquemáticos.
*   **Componentes de UI:** Botones de navegación "Bridge" con retroalimentación visual (neón/pulso) para indicar flujo de datos activo.

**3. Implementación del Editor de Esquemas (`SchematicEditor.jsx`)**
*   **Tecnología:** Integración de la librería `reactflow` para manejo de nodos y aristas.
*   **Biblioteca de Componentes:**
    *   Pasivos: Resistencias, Capacitores, Bobinas (Inductores).
    *   Activos: Transistores, Diodos, Fuentes (AC/DC).
    *   Instrumentación: Osciloscopios.
*   **Funcionalidad:** Drag-and-drop (simulado), conexión de nodos, visualización de valores.

**4. Resolución de Incidencias Críticas**
*   **Pantalla Blanca en `/lab-electronics`:**
    *   *Causa:* Conflicto de dependencias (`reactflow` vs React 19) y errores silenciosos en el renderizado.
    *   *Solución:* Instalación de `reactflow` con `--legacy-peer-deps` y encapsulamiento de rutas en `<ErrorBoundary>`.
*   **Contenedores Zombie:**
    *   *Causa:* Contenedor `sigct_frontend` antiguo bloqueando el puerto y sirviendo archivos cacheados.
    *   *Solución:* `docker stop/rm` y limpieza de procesos Node huérfanos.
*   **Rutas de Navegación:** Corrección del mapeo en `App.jsx` para dirigir `/lab-electronics` y `/advanced-math-v2` correctamente.

**5. Procedimiento de Mantenimiento de Espacio en Disco (Docker/WSL)**
Para liberar espacio consumido por el disco virtual de Docker (`ext4.vhdx`), ejecutar periódicamente:

1.  **Limpieza Rápida (Desde Terminal):**
    ```bash
    docker system prune -f
    ```
2.  **Compactación Profunda (Requiere PowerShell Administrador):**
    *   Cerrar Docker Desktop y WSL:
        ```powershell
        wsl --shutdown
        ```
    *   Ejecutar Diskpart:
        ```powershell
        diskpart
        # Dentro de diskpart:
        select vdisk file="C:\Users\bagm2\AppData\Local\Docker\wsl\data\ext4.vhdx"
        compact vdisk
        exit
        ```
    *   Reiniciar Docker Desktop.

**Próximos Pasos Inmediatos:**
*   Generación de Netlist SPICE desde el Editor de Esquemas.
*   Integración de `ngspice` (vía Pyodide) para simular los circuitos dibujados.

## 29. Actualización v3.1: Motor de Simulación y Análisis de Circuitos (2026-01-28)

**1. Motor de Simulación (Python/Pyodide)**
*   Implementación de un solver de circuitos en Python puro (`circuit_solver.py` integrado en JS) que ejecuta análisis transitorios usando el método de **Newton-Raphson**.
*   Soporte para componentes lineales (R, L, C, Fuentes) y no lineales (Diodos, Transistores BJT).
*   **Modelo Ebers-Moll**: Simulación realista de transistores NPN con parámetros configurables (Beta, Is, Vt).

**2. Visualización y Métricas**
*   **Osciloscopio Digital**: Gráficas interactivas de voltaje vs. tiempo para múltiples nodos.
*   **Métricas de Ingeniería**: Cálculo automático de Vmax, Vmin, Vpp, Vrms, Frecuencia y THD (Distorsión Armónica Total).
*   **Tabla de Resultados**: Visualización dinámica de datos en el panel inferior, con soporte para copiar a portapapeles.

## 30. Actualización v3.2: Integración de Laboratorios y Análisis Espectral (2026-01-28)

**1. Bridge (Puente) de Datos Global**
*   Uso de `Zustand` para compartir el estado de la simulación (`electronicsData`) entre el Laboratorio de Electrónica y el de Matemáticas Avanzadas.
*   Persistencia de datos: El diseño del circuito y los resultados de simulación sobreviven a la navegación entre pestañas.

**2. Análisis Espectral (FFT)**
*   Implementación de Transformada Rápida de Fourier (FFT) en el motor de simulación.
*   Visualización del espectro de frecuencia (Magnitud vs. Frecuencia) en el panel de resultados.
*   Cálculo de THD basado en los armónicos detectados.

**3. Laboratorio de Matemáticas Avanzadas (`AdvancedMathLabV2`)**
*   Nueva pestaña dedicada al análisis matemático profundo de señales provenientes de electrónica.
*   Herramientas de visualización: Retrato de Fase (V vs dV/dt) y Análisis de Señal Real.

## 31. Actualización v3.3: Mejoras de Usabilidad en Diagramación (2026-01-28)

**1. Herramientas de Edición Geométrica**
*   **Rotación de Componentes**: Implementación de rotación de 90° para cualquier componente seleccionado (botón "Rotar").
*   **Espejo/Reflexión**: Nueva función "Espejo" para invertir componentes horizontalmente (útil para transistores y configuración de circuitos complejos).
*   **Manejo de Conexiones**:
    *   **Alternancia de Estilo de Línea**: Opción para cambiar entre líneas curvas (Bezier) y líneas rectas ortogonales (estilo Ingeniería/Manhattan) para mejorar la legibilidad de diagramas profesionales.
    *   **Mejora de Handles**: Aumento del área de interacción de los puertos de conexión (handles) para facilitar el cableado.

**2. Persistencia de Preferencias**
*   El estado del estilo de línea (Recta/Curva) se infiere automáticamente al cargar un esquema guardado para mantener la consistencia visual.

## 32. INCIDENTE CRÍTICO Y RECUPERACIÓN (2026-01-29)

**1. Descripción del Incidente**
El sistema sufrió una caída total del entorno de desarrollo (frontend inaccesible) y errores persistentes en el módulo de "DISEÑO" que impedían la simulación.
*   **Síntomas:**
    *   Error de "Pantalla Blanca" o "Error en el componente" al cargar el Editor de Esquemas.
    *   Fallo al levantar Docker (`bind: Only one usage of each socket address`).
    *   Confusión sobre la existencia de un supuesto script `fix_schematic.py`.

**2. Análisis de Causa Raíz**
*   **Infraestructura:** Un proceso huérfano (PID 1164) mantenía bloqueado el puerto 5173, impidiendo el arranque de Vite/React.
*   **Código:** El componente `ScopeNode` en `SchematicEditor.jsx` carecía de validación de datos nulos (`if (!data) return null;`), provocando un crash inmediato al renderizar sondas sin etiqueta.
*   **Alucinación de IA Externa:** La referencia a `fix_schematic.py` fue un diagnóstico erróneo de una herramienta externa; dicho archivo nunca existió en el repositorio.

**3. Acciones Correctivas**
*   **Infraestructura:** Eliminación forzada del proceso zombie (`taskkill /PID 1164 /F`) y reinicio limpio de contenedores.
*   **Código:** Implementación de "Blindaje" en `SchematicEditor.jsx`:
    *   Validación de nulidad en todos los componentes (`SourceNode`, `ScopeNode`, `OpAmpNode`, etc.).
    *   Filtrado automático de nodos corruptos al cargar el historial (`localStorage`).

**4. Plan de Consolidación (En Progreso)**
*   **Visibilidad de Controles:** Habilitar el panel de Generador de Señales y Osciloscopio dentro del modo "DISEÑO" para permitir ajustes en tiempo real.
*   **Integración de Señales:** Conectar los parámetros del Generador (Amplitud, Frecuencia, Tipo de Onda) directamente a las fuentes de voltaje (`SourceNode`) del esquema.

## 33. ESTABILIZACIÓN DEL MODO DISEÑO Y RECUPERACIÓN FINAL (2026-01-29)

**1. Incidente de Regresión en Diseño**
*   Tras intentar visualizar los controles del osciloscopio, el modo DISEÑO volvió a fallar ("Pantalla Blanca").
*   **Causa Raíz:**
    1.  **Vulnerabilidad de Componentes:** Los nuevos componentes `FlipFlopNode` y `ShiftRegisterNode` carecían de la validación de seguridad contra datos nulos (`if (!data) return null;`).
    2.  **Estado Inconsistente:** Posible caché de Docker/Vite manteniendo versiones antiguas.

**2. Solución Implementada**
*   **Código:** Se agregó `if (!data) return null;` a `FlipFlopNode`, `ShiftRegisterNode` y `KarnaughMapNode` en `SchematicEditor.jsx`.
*   **Infraestructura:** Reinicio forzado del contenedor frontend para asegurar despliegue de cambios.

## 34. MIGRACIÓN DE CONTROLES DE OSCILOSCOPIO (2026-01-30)

**1. Requerimiento**
*   Mover la funcionalidad de control del osciloscopio (Time/Div, Volts/Div, Offsets) del modo "SIMULACIÓN" al modo "DISEÑO".
*   El objetivo es permitir el ajuste de las gráficas de simulación *mientras* se edita el circuito, evitando el cambio constante de pestañas.
*   El modo "SIMULACIÓN" se reserva para visualización pura de señales y análisis espectral/armónicos.

**2. Implementación**
*   **SchematicEditor.jsx:**
    *   Habilitación de props `timeDiv`, `voltsDiv`, `ch1Offset`, `ch2Offset`.
    *   Implementación de lógica `processedData` para aplicar escalado y offsets dinámicos a las gráficas del modo diseño.
    *   Configuración de `XAxis` y `YAxis` con dominios dinámicos (`domain`) y ticks calculados para reflejar la escala seleccionada.
*   **ElectronicsLab.jsx:**
    *   Paso de props de estado (timeDiv, voltsDiv, offsets) al componente `SchematicEditor`.

## 35. CORRECCIÓN DE FUENTES DE SEÑAL Y SINCRONIZACIÓN (2026-01-30)

**1. Problema Identificado**
*   Las fuentes de voltaje (`SourceNode`) en el modo DISEÑO generaban únicamente señales senoidales o constantes, ignorando la configuración de onda (Cuadrada/Triangular) del Generador de Señales o la selección manual.
*   Causa: El manejador de eventos `onNodeDoubleClick` en `SchematicEditor.jsx` tenía codificado `waveType: 'sine'` de forma fija (hardcoded) para ediciones manuales.

**2. Solución**
*   **Edición Manual:** Se actualizó `onNodeDoubleClick` para permitir al usuario seleccionar explícitamente el tipo de onda (Sine, Square, Triangle) cuando edita una fuente AC manualmente.
*   **Sincronización Automática (LAB):** Se verificó que la sincronización con el Generador de Señales (`useLab: true`) propaga correctamente el tipo de onda gracias a la actualización previa del hook `useEffect` de sincronización.
*   **Backend:** Se confirmó que la generación del Netlist y el solver Python soportan correctamente los parámetros de onda (`square`, `triangle`).

## 36. AJUSTES DE INTERFAZ Y NUEVOS COMPONENTES (2026-01-30)

**1. Limpieza de Interfaz (Modo DISEÑO)**
*   **Problema:** La tabla de "Modulación AM" ocupaba espacio innecesario en el modo DISEÑO, donde no es relevante.
*   **Solución:** Se aplicó renderizado condicional en `ElectronicsLab.jsx` para ocultar los controles de Modulación AM cuando `viewMode !== 'schematic'`.

**2. Nuevos Componentes**
*   **Diodo Rectificador:** Se agregó el botón "Diodo" a la barra de herramientas BASIC en `SchematicEditor.jsx`. El componente `DiodeNode` ya existía en el código pero no era accesible desde la UI.

**3. Infraestructura**
*   **Resolución de Conflictos de Puerto:** Se liberó el puerto 5173 (bloqueado por procesos Node.js huérfanos) para permitir el arranque correcto de Docker.

---

#### 📅 **13 de Septiembre 2026 | UBTN — Análisis Arquitectónico de Telemetría Biológica**
**Sesión**: Diseño del subdominio DDD `BiologicalTelemetry` (UBTN) — análisis sin implementación.
**Responsable**: Bernardo Gómez + IA de desarrollo
**Rama**: `feature/ubtn-biological-telemetry`

##### Trabajo Realizado (entregables de la sesión)

1. Análisis arquitectónico completo del Telemetry Context: `SensorReading` (y sus value objects `Temperature`/`Humidity`/`SensorId`), `RobotTelemetry` (Fase 6, V1), `EventBusPort`/`LabSignal`/`InMemoryEventBus`, `SensorReadingRepositoryPort` y adaptadores (`DjangoSensorReadingRepository`, `SensorReadingMapper`, `InMemorySensorReadingRepository`, `LegacySensorReadingRepositoryAdapter`).
2. Diseño del subdominio **`BiologicalTelemetry`** como bounded context hermano, **sin modificar `SensorReading` ni romper la señal `sensor_reading`** del bus. Entidades nuevas propuestas: `BiologicalReading`, `AnimalSubject`, `CollarDevice`; VOs con rangos fisiológicos por especie; puertos propios (`BiologicalReadingRepositoryPort`, `CollarDeviceRepositoryPort`, `BioAlertPort`).
3. Investigación de integración futura: ESP32, ADS1292R (ECG), MAX30102 (PPG/SpO₂), MPU6050 (IMU), BeagleBone Black Rev C como gateway, protocolo MQTT y IA predictiva.
4. Contratos de evento nuevos propuestos: `signal_type="biological_reading"` (source `bio`) — el flujo existente `sensor_reading` queda inalterado.
5. Documentación materializada: `docs/UBTN_ARCHITECTURE.md`, `docs/UBTN_ROADMAP.md` (fases U0-U7) y `docs/UBTN_BBB_EDGE_GATEWAY.md`. Actualización de `README.md`, `PLAN_MAESTRO.md` (Fase 9) y documentación de onboarding IA.

##### Restricciones respetadas

- Sin trabajo sobre `main`; rama dedicada creada.
- `SensorReading` y entidades del Telemetry Context intactas.
- Compatibilidad con Telemetry Context y `EventBusPort` preservada por diseño (ADR-UBTN-01..06).

##### Próximos pasos (backlog, no iniciados)

- Aprobación del diseño; luego Fase U1 (scaffolding DDD + dominio puro + tests) según `docs/UBTN_ROADMAP.md`.

**Resultado**: ✅ Diseño cerrado en documentación; 0% de código nuevo. No se implementó nada en esta rama.

---

#### 📅 **13 de Septiembre 2026 | UBTN — Profundización U0: Documentación Arquitectónica Completa**
**Sesión**: Agotar el espacio arquitectónico del UBTN en diseño (análisis, ADRs, gobernanza, DDD, investigación) — sin programar.
**Responsable**: Bernardo Gómez + IA de desarrollo
**Rama**: `feature/ubtn-biological-telemetry`

##### Trabajo Realizado (entregables de la sesión)

1. **`docs/UBTN_ADR_INDEX.md`** — registro central de decisiones: ADR-UBTN-01..16 con estado (Propuesta), fuente por documento y decálogo de decisiones protegidas (no-divergencia).
2. **`docs/UBTN_RISK_ANALYSIS.md`** — registro de riesgos 5×5: técnicos, regulatorios (Ley 1581/2012, bienestar animal, bandas de radio), hardware, conectividad rural, autonomía energética, sensores biométricos e interoperabilidad (22 riesgos; umbrales de detención por fase).
3. **`docs/UBTN_DOMAIN_MODEL.md`** — DDD táctico completo: bounded context, entities (`BiologicalReading`, `AnimalSubject`, `BiologicalNode`), VOs, domain events, agregados, comandos/queries, repositories/ports y context map ampliado (formas factor + `FacilityId`).
4. **`docs/UBTN_SENSOR_CATALOG.md`** — comparativa técnica: ESP32 (WROOM-32/S3/C3), ADS1292R, MAX30102, MPU6050, MAX86150, LoRa (SX1276/78), BLE y BBB Rev C; matriz de enlaces, presupuesto energético y ADR-12/13.
5. **`docs/UBTN_USE_CASES.md`** — 8 líneas: bovinos, caninos, felinos, equinos, caprinos, ovinos, apicultura y piscicultura (canales, forma factor, rangos de referencia, alertas, MVP por caso).
6. **`docs/UBTN_DATA_CONTRACTS.md`** — contratos JSON de diseño (`reading`, `burst`, `status`, `alert`, `link`) + envelope V4 y señales EventBus del subdominio. NO implementados.
7. **`docs/UBTN_EDGE_AI_STRATEGY.md`** — gateway BBB-01, MQTT QoS, store-and-forward, offline-first, TinyML (evolución en BBB-02) y pipeline de IA predictiva (alerta ≠ diagnóstico).
8. **`docs/UBTN_LAB_INTEGRATION.md`** — integración con Robótica, Telecomunicaciones, Electrónica, IA, Agricultura y piso STEM (sin modificar ninguna línea existente).
9. **`docs/UBTN_RESEARCH_BACKLOG.md`** — 18 líneas de investigación priorizadas (RI-P0/P1/P2) con dependencia por fase.
10. **`docs/UBTN_INDEX.md`** — índice general, árbol documental de la familia, matriz de trazabilidad (requisito↔ADR↔riesgo↔fase) y verificación de cobertura del espacio arquitectónico.
11. Refuerzo de la documentación existente: referencias cruzadas nuevas en `UBTN_ARCHITECTURE.md`, `UBTN_ROADMAP.md` y `UBTN_BBB_EDGE_GATEWAY.md`.

##### Restricciones respetadas

- Solo documentación/arquitectura/gobernanza/DDD/investigación. **Cero código.**
- `src/backend`, `src/frontend`, `SensorReading`, `RobotTelemetry`, `EventBusPort`, `sensor_reading` y `wiring.py` intactos e incompatibles de modificar.
- Sin migraciones, tablas, endpoints ni código de producción.
- Rama `feature/ubtn-biological-telemetry`; `main` intacto.

##### Próximos pasos (backlog, no iniciados)

- Aprobar gate U0 (ratifica ADR Propuesta → Aprobada), cerrar Fases 7-8 del `PLAN_MAESTRO.md` y resolver backlog de investigación P0 antes de Fase U1.

**Resultado**: ✅ Espacio arquitectónico UBTN agotado en diseño (13 documentos); 0% de código nuevo.

---

#### 📅 **13 de Septiembre 2026 | UBTN — MISIÓN CRÍTICA: Arquitectura Profunda y Auditoría de la Familia**
**Sesión**: Transformar el UBTN en especificación técnica casi lista para implementación mediante 12 documentos de arquitectura profunda + auditoría crítica de la familia — sin programar.
**Responsable**: Bernardo Gómez + IA de desarrollo
**Rama**: `feature/ubtn-biological-telemetry`

##### Trabajo Realizado (entregables de la sesión)

1. **12 documentos nuevos de arquitectura profunda:**
   `UBTN_CONTEXT_MAP.md` (mapa de contextos DDD), `UBTN_AGGREGATE_DESIGN.md` (agregados y consistencia), `UBTN_EVENT_STORMING.md` (hot-spots de provisioning y umbral), `UBTN_TELEMETRY_EVOLUTION_STRATEGY.md` (**ADR-17**), `UBTN_MQTT_ARCHITECTURE.md` (broker/LWT/QoS/RETAIN), `UBTN_DATABASE_EVOLUTION.md` (**ADR-18**), `UBTN_HARDWARE_ROADMAP.md` (V1-V4), `UBTN_FRONTEND_UX_STRATEGY.md` (**ADR-20**), `UBTN_SECURITY_MODEL.md` (**ADR-19**), `UBTN_OPERATIONS_RUNBOOK.md` (OPR/RR), `UBTN_FIELD_DEPLOYMENT_GUIDE.md` (escenarios de campo) y `UBTN_RESEARCH_GAPS.md` (gaps físicos/biológicos).
2. **`docs/UBTN_AUDIT_REVIEW.md`** — auditoría crítica e independiente de la familia: 8 hallazgos (3 altos, 5 medios/bajos) con severidad, evidencia y estado de reconciliación.
3. **Reconciliación de hallazgos:** renombrado `CollarDevice`→`BiologicalNode` en ARCHITECTURE/ROADMAP/BBB/ADR_INDEX; unificado QoS 1 + RETAIN del tópico `status` (BBB/EDGE_AI/DATA_CONTRACTS); estandarizado `ubtn/{node_id}/alert`; corregidas referencias de sección del ADR_INDEX (ADR-07/08/09/10/12 y puerto ADR-02); nota de variable MVP abierta (A-7) y dependencia de gaps para TinyML (A-5).
4. **Índices y trazabilidad:** ADR_INDEX con ADR-01..20 + trazabilidad por documento ampliada; UBTN_INDEX v1.1 (árbol de 26 docs, trazabilidad R20-R30, 23 dimensiones de cobertura).

##### Restricciones respetadas

- Solo documentación/arquitectura. **Cero código.**
- `src/backend`, `src/frontend`, `SensorReading`, `RobotTelemetry`, `EventBusPort`, `sensor_reading` y `wiring.py` intactos.
- Sin migraciones, tablas, endpoints ni código de producción.
- Rama `feature/ubtn-biological-telemetry`; `main` intacto.

##### Próximos pasos (backlog, no iniciados)

- Resolver el hallazgo A-7 (variable del MVP: NTC/T° vs HR del set actual) antes de comprar hardware del prototipo.
- Aprobar gate U0 (ADR Propuesta → Aprobada) y cerrar Fases 7-8 del `PLAN_MAESTRO.md` antes de Fase U1.

**Resultado**: ✅ Especificación técnica profunda completada (26 documentos UBTN, 0% código); auditoría con 3 hallazgos altos reconciliados o etiquetados como deuda abierta.

---

#### 📅 **14 de Septiembre 2026 | SIGCTiArural — Gate U0.5: Arquitectura de Refactorización Global**
**Sesión**: Preservar la identidad del ecosistema (Conocimiento → Laboratorios → Hardware → Protocolos → Telemetría → IA → Proyectos Reales) mientras se diseña la refactorización de dashboard/navegación/hardware catalog — sin programar.
**Responsable**: Bernardo Gómez + IA de desarrollo
**Rama**: `feature/ubtn-biological-telemetry` (sin tocar `main`)

##### Trabajo Realizado (entregables de la sesión)

1. **8 documentos de diseño (familia `SIGCTIARURAL_*`):** `SIGCTIARURAL_VISION_ALIGNMENT.md` (identidad/no-negociables), `SIGCTIARURAL_LAB_CONNECTIVITY_MODEL.md` (mapa de labs + gaps GLC-01..07), `SIGCTIARURAL_HARDWARE_LEARNING_MODEL.md` (qué se aprende por hardware + gaps GHL-01..05), `SIGCTIARURAL_DASHBOARD_NAVIGATION_MODEL.md` (IA canónica por 5 personas), `SIGCTIARURAL_CAPABILITIES_VS_HARDWARE.md` (hardware ≠ capacidad), `SIGCTIARURAL_REFACTORING_GUARDRAILS.md` (GR-01..12), `SIGCTIARURAL_DASHBOARD_REIMAGINED_V2.md` (spec visual, sin código) y `SIGCTIARURAL_REFACTORING_AUDIT.md` (auditoría crítica).
2. **Auditoría brutal de las propias propuestas:** 5 contradicciones (C-01..05), 2 errores conceptuales (CE-01/02), 2 duplicidades (D-01/02), sobre-ingeniería y riesgos educativos (ER-01..03). Reconciliación aplicada en los documentos fuente.
3. **Veredicto de la Misión Final:** se construye la **plataforma científica sostenible**, no una interfaz bonita; la prueba es la trazabilidad (cada dato → fuente real).
4. **Registro en `SIGCT_RURAL_SYSTEM_BOOT.md`** (línea Refactorización Global, Fase 6, mapa de continuidad) y `PLAN_MAESTRO.md` (referencias).

##### Restricciones respetadas

- Solo documentación/diseño. **Cero código.** `src/backend`, `src/frontend` y `src/embedded` intactos.
- Sin migraciones, endpoints ni código de producción.
- Rama `feature/ubtn-biological-telemetry`; `main` intacto.

##### Próximos pasos (backlog, no iniciados)

- Gate de aprobación del diseño U0.5; conversión de guardarraíles GR-01..12 en checklist de implementación (Fase U1 de frontend, tras Fases 7-8 del PLAN_MAESTRO).

**Resultado**: ✅ Identidad, hardware model, lab connectivity, knowledge model y navegación validados en diseño; refactorización protegida; 0% de código nuevo.

---

#### 📅 **14 de Septiembre 2026 | Misión Crítica — PRESERVACIÓN + EXPANSIÓN del Ecosistema (Regla Suprema: NADA DESAPARECE)**

**Sesión**: Refactorizar SIGCTiArural por **ampliación, no por sustitución** — preservar BBB-01/02/03, Dashboard, Telemetría, IA, Laboratorios, Conocimiento, Hardware, Proyectos, contextos, `Telemetry`, `RobotTelemetry`, `SensorReading` y el conocimiento histórico, mientras se diseña la v2. Sin programar.
**Responsable**: Bernardo Gómez + IA de desarrollo
**Rama**: `feature/ubtn-biological-telemetry` (sin tocar `main`)

##### Trabajo Realizado (entregables de esta sesión)

1. **6 documentos nuevos de la familia `SIGCTIARURAL_*`:** `SIGCTIARURAL_PRESERVATION_STRATEGY.md` (qué se preserva/protege/jamás se rompe con justificación), `SIGCTIARURAL_COMPONENT_MAP.md` (inventario verificado del filesystem `src/frontend/src/**`), `SIGCTIARURAL_EVOLUTION_MATRIX.md` (por módulo: actual→futuro→compatibilidad→riesgo→prioridad), `SIGCTIARURAL_NAVIGATION_EVOLUTION.md` (navegación aditiva sin romper hábitos), `SIGCTIARURAL_IMPLEMENTATION_READINESS.md` (qué está listo / qué no / con checklist U1) y `SIGCTIARURAL_PRESERVATION_AUDIT.md` (auditoría crítica).
2. **Actualización de Misión 4 (regla NO ELIMINAR NADA):** `SIGCTIARURAL_DASHBOARD_REIMAGINED_V2.md` §10 reescrito — los tiles "Integraciones Futuras" (RPI-05/FPGA-X/ARDUINO-UNO-Q/ALEXA-IOT/DRONE-NAV) se realojan en el Hardware Catalog **sin borrarse**; los BBB-01/02/03 permanecen visibles en "Operación".
3. **Auditoría de preservación (PA-01..PA-12):** auth latente, banner debug, `routeMap` de voz, `_deprecated/*`, generador del knowledge registry, ESP32/Jetson/STM32 sin representación, Falstad/SchematicEditor frágil, estados simulados falsos, riesgos de simplificación excesiva — todos reconciliados y garantizados.
4. **Inventario exacto del frontend** (rutas, componentes, hooks, servicios, auth, knowledge hub) como fuente de verdad para la refactorización.

##### Restricciones respetadas

- Solo documentación/diseño. **Cero código.** `src/backend`, `src/frontend` y `src/embedded` intactos.
- Sin migraciones, endpoints ni código de producción.
- Rama `feature/ubtn-biological-telemetry`; `main` intacto.

##### Próximos pasos (backlog, no iniciados)

- Aprobación del dueño para gate U1: decisión de auth (D-A), banner debug (D-B), localización del generador del registry (D-C), A-7 UBTN (D-A-7) y rol de Jetson/STM32/FPGA/MiniPC (D-E).

**Resultado**: ✅ Estrategia de preservación completa y verificada; inventario total; matriz de evolución; navegación aditiva; readiness con checklist; auditoría brutal con reconciliación. Se puede afirmar: *SIGCTiArural v2 es más grande, más ordenado y más potente que v1; no se perdió absolutamente nada.*

---

#### 📅 **14 de Septiembre 2026 | MISIÓN CRÍTICA — Transición a la Dashboard Ganadora (Migración Frontend)**

**Sesión**: Diseñar la transición completa del frontend desde el Dashboard actual hasta la **Dashboard Ganadora** (`SIGCTIARURAL_DASHBOARD_REIMAGINED_V2.md`) sin escribir código — responder las 7 preguntas de la Misión (archivos React existentes, componentes que sobreviven/cambian, cómo migrar, orden, qué NO tocar, cómo llegar a la Ganadora) y auditar el plan.
**Responsable**: Bernardo Gómez + IA de desarrollo
**Rama**: `feature/ubtn-biological-telemetry` (sin tocar `main`)

##### Trabajo Realizado (entregables de esta sesión)

1. **8 documentos nuevos de la familia `SIGCTIARURAL_*`:** `SIGCTIARURAL_FRONTEND_MIGRATION_PLAN.md` (7 fases con features flags/rollback y gates), `SIGCTIARURAL_COMPONENT_MIGRATION_MATRIX.md` (clasificación PRESERVAR/AMPLIAR/MOVER/DEPRECAR/NO TOCAR de `src/frontend/src/**`), `SIGCTIARURAL_PAGE_MAPPING.md` (mapa actual→futuro por página), `SIGCTIARURAL_DASHBOARD_GAP_ANALYSIS.md` (existe/falta/sobra/ampliar, sin eliminar), `SIGCTIARURAL_ROUTE_EVOLUTION.md` (14 rutas congeladas + 2 nuevas aditivas + redirects), `SIGCTIARURAL_HARDWARE_CATALOG_IMPLEMENTATION_PLAN.md` (catálogo preservando BBB-01/02/03 e incorporando ESP32/STM32/Arduino/RPi/Jetson/FPGA/MiniPC), `SIGCTIARURAL_LAB_PRESERVATION_STRATEGY.md` (7 áreas — nada queda huérfano) y `SIGCTIARURAL_MIGRATION_AUDIT.md` (riesgos R-01..12, dependencias ocultas, olvidados, decisiones bloqueantes).
2. **Auditoría final de la migración:** 12 riesgos de implementación categorizados y mitigados; dependencies ocultas (Falstad vendored, `mathHelpers`, doble dot de estado, tuplas de `lab-data.js`, enlaces externos de tiles) inventariadas; verificada la regla NADA DESAPARECE (matriz cerrada).
3. **Radiografía de decisiones que bloquean U1 (no el diseño):** D-A (Auth), D-B (banner debug), D-C (generador del registry), D-A-7 (MVP UBTN), y nueva **D-D** (fuente de `catalog-data.js`).
4. **Veredicto del auditor:** listo para Gate U1 en diseño; Fases 1-3 (dashboard/catálogo/breadcrumb) pueden avanzar; Fases 4-6 requieren las decisiones del dueño.

##### Restricciones respetadas

- Solo documentación/diseño. **Cero código.** `src/backend`, `src/frontend` y `src/embedded` intactos.
- Sin migraciones, endpoints ni código de producción.
- Rama `feature/ubtn-biological-telemetry`; `main` intacto.
- No se diseñan nuevas visiones/dashboards: la Ganadora (`DASHBOARD_REIMAGINED_V2`) es la única referencia de diseño.

##### Próximos pasos (backlog, no iniciados)

- Decisiones del dueño bloqueantes: D-A, D-B, D-C, D-A-7 y **D-D** (fuente de `catalog-data.js`).
- Tras decisiones: convertir los 8 documentos en el checklist de implementación de la **Fase U1 de frontend** (pus, sin sustitución).

**Resultado**: ✅ Plan de migración completo, verificable y auditable; 8 documentos nuevos; ninguna ruta/componente/funcionalidad pierde su lugar; cero líneas de código.

---

#### 📅 **14 de Septiembre 2026 | U1 — Auditoría final, resolución de bloqueantes y Bootstrap (NO GO → GO)**
**Sesión**: Cerrar el NO GO emitido y preparar la implementación real del frontend: resolver los 6 bloqueantes de decisión (D-A/D-B/D-C/D-D/D-A-7/R-13), fijar el primer archivo React y el plan U1.1-U1.4. Solo documentación/diseño; cero código.
**Responsable**: Bernardo Gómez + IA de desarrollo
**Rama**: `feature/ubtn-biological-telemetry` (sin tocar `main`)

##### Trabajo Realizado (entregables de esta sesión)

1. **`SIGCTIARURAL_U1_GO_NO_GO.md`** — auditoría final del gate U1 sobre los 9 documentos autorizados: veredicto **NO GO** documentado (gate formal Fases 7-8 no cerrado + decisiones pendientes + hallazgos R-13/R-14 nuevos) con checklist de paso a GO.
2. **`SIGCTIARURAL_U1_BLOCKERS_RESOLUTION.md`** — resolución de los 6 bloqueantes con verificación en código (solo lectura): **D-A** auth latente (sin rutas), **D-B** relabel honesto del banner en U1.3, **D-C** diferido (el generador `generate_knowledge_registry.py` no existe en el repo), **D-D** = `catalog-data.js` (módulo estático, patrón `lab-data.js`), **D-A-7** = temperatura corporal (DS18B20) como MVP UBTN, **R-13** = instanciación aditiva de `Telemetry3DScene` (hoy solo lo consume `RoboticsLab.jsx`). Veredicto: **GO CON CONDICIONES**.
3. **`SIGCTIARURAL_U1_BOOTSTRAP.md`** — plan de ejecución: primer archivo `catalog-data.js` (nuevo, 100 % aditivo), riesgo y rollback por "resta", snapshot + pruebas manuales, 14 rutas + `/hardware-catalog`, componentes NO tocables en U1.1, y plan U1.1-U1.4 con criterio de éxito y rollback por fase. Veredicto: **GO para U1.1** (condicionado a firmas del dueño + gate + snapshot).

##### Restricciones respetadas

- Solo documentación/diseño. **Cero código.** `src/backend`, `src/frontend` y `src/embedded` intactos.
- Sin commits ni push; `main` intacto. No se crearon roadmaps, visiones ni familias documentales nuevas.

##### Próximos pasos (backlog, no iniciados)

- Dueño: firmar las 6 decisiones (checklist `SIGCTIARURAL_U1_BLOCKERS_RESOLUTION.md` §7) y confirmar el gate U1 (Fases 7-8 u override).
- Ejecutar U1.0 (snapshot + regresión baseline) y luego U1.1: `catalog-data.js` + `HardwareCatalogPage.jsx` + ruta `/hardware-catalog`.

**Resultado**: ✅ NO GO → GO CON CONDICIONES → GO para U1.1; plan de ejecución aditivo y reversible; todo el ecosistema preservado (NADA DESAPARECE).

---

#### 📅 **29 de Noviembre 2026 | CIERRE GOBERNADO DE FASES 7/8 → GATE U1 → FASE 9 HABILITADA (Paso 1)**

**Sesión**: cierre técnico y documental del Paso 1 de la hoja de ruta consolidada: ratificación ejecutiva de los 6 bloqueantes y de la 7ª confirmación del gate U1, cierre gobernado de Fases 7 y 8, habilitación condicionada de Fase 9 y registro del acta. Solo documentación canónica existente, mediante actualizaciones aditivas / `supersedes`; cero código.
**Responsable**: Bernardo Adolfo Gómez Montoya (ratificación explícita, 2026-11-29).
**Rama**: `feat/ml-vision-audio-pipeline` · HEAD `8386f6a2c6b5be703f2e7a3bffe6fb0d5d217142`. Sin `git add`, commit, push, merge, rebase, stash ni tags nuevos.

##### Ratificación registrada

- **6 decisiones firmadas**: D-A (auth latente, sin rutas en U1) · D-B (relabel honesto del banner en U1.3) · D-C (generador diferido; índice ampliado de forma aditiva y manual en U1.4) · D-D (`catalog-data.js`, módulo JS estático patrón `lab-data.js`) · **D-A-7** (MVP UBTN = temperatura corporal con **`DS18B20`** / `BODY_TEMP`; `HR/RR` y actividad diferidos) · R-13 (`Telemetry3DScene` por instanciación aditiva, Robótica intacta).
- **7ª firma**: confirmación del gate `U1` con cierre gobernado de Fases 7/8, **condicionada** a `U1.0` (snapshot funcional + regresión baseline: 14 rutas, 12 comandos de voz, V3, 3D de `/labs/robotics`, `/knowledge`) y a los criterios verificados de ambas fases.
- **Estado de UBTN**: decisión de diseño ratificada; operativamente **`DISENO`**. No hay compra, montaje, firmware desplegado ni evidencia de campo; la validación de contacto en **3 jornadas** sigue siendo criterio de aceptación del futuro prototipo. La ratificación no eleva la señal a `REAL`/`REAL-LOCAL`.

##### Acta de cierre de Fases 7 y 8

- **Fase 7 — Refactorización modular por contextos**: se declara cerrada sobre sus criterios de salida (contextos con límites explícitos, contratos consumibles y versionados, cambios verificables con evidencia, funcionalidad existente intacta), con el registro documental existente como fuente de verdad.
- **Fase 8 — Continuidad operativa, observabilidad y hardening**: se declara cerrada sobre sus criterios de salida (arranque reproducible desde cero, health checks verificados, entornos aislados, pipelines con estado honesto y evidencia asociada).
- **Salvedad explícita agendada**: el saneamiento acotado de puertos/rutas del cliente HTTP **`VITE_API_URL`** (convención incompatible entre `AuthContext.jsx` y `useRoboticsApi.js`) queda **agendado como tarea de ejecución antes de publicar**. No se ejecuta en este cierre, no modifica contratos de productor y no invalida el acta; su normalización es un paso acotado del Paso 2.
- **Veredicto**: `NO GO` → `GO CON CONDICIONES` (2026-09-14) → **`GO` gobernado** (2026-11-29), habilitando `U1.0 → U1.1` sin autorizar aún cambios de código.

##### Fase 9 habilitada

- Fase 9 pasa de «planificada» a **habilitada bajo la regla de un MVP por línea**. Para UBTN, el MVP es una sola variable validada de extremo a extremo: **`BODY_TEMP` / `DS18B20`** (sensor → ingesta → almacenamiento → visualización → alerta), con `HR/RR` y actividad como fases posteriores gateadas.
- Puertos propios del subdominio (`BiologicalReadingRepositoryPort`, `BiologicalNodeRepositoryPort`, `BioAlertPort`) sin modificar `SensorReading` (ADR-UBTN-01). Cualquier ampliación requiere aprobación y gate propios.

##### Restricciones preservadas

`render.yaml` permanece **pausado** (sin push ni deploy). Sin ONNX en solitario, sin re-ejecución de M2 `single-use`, sin reentrenamiento de M1, sin mezcla C1 con C0, sin tocar `data/`, `benchmark/`, `tools/`, los 5 archivos protegidos del corte A+B (`65cf853`, incluido `signalCatalog.js`), `knowledgeRegistry.generated.json`, Docker, puertos, `stash@{0}` ni tags.

**Resultado**: ✅ acta gobernada de Fases 7/8 registrada · Gate `U1` = `GO` condicionado a `U1.0` · Fase 9 habilitada con MVP UBTN `BODY_TEMP`/`DS18B20` · cero código, cero operaciones Git.

---

#### 📅 **29 de Noviembre 2026 | PASO 2A — SNAPSHOT U1.0 + NORMALIZACIÓN DE `VITE_API_URL`**

**Sesión**: verificación U1.0 y saneamiento acotado de la convención del cliente HTTP en el frontend. Rama `feat/ml-vision-audio-pipeline` · HEAD `8386f6a2c6b5be703f2e7a3bffe6fb0d5d217142`. Sin `git add`, commit, push, merge, rebase, stash ni tags nuevos.

- **U1.0 verificado y registrado** en `docs/SIGCTIARURAL_U1_0_BASELINE.md` §10: 14 rutas canónicas intactas (+4 aditivas), 12 comandos de voz intactos (+3 aditivos en `routeMap`, +`cmsc` en `VOICE_NAV_TARGETS`), V3 presente, 3D de `/labs/robotics` intacto, `/knowledge` resolviendo y `knowledgeRegistry.generated.json` sin mutar. `npm run build` baseline → EXIT 0 (31,02 s). La dimensión visual/E2E en navegador queda **expresamente no ejecutada** por la prohibición de tocar puertos; no se afirma «consola limpia» en vivo.
- **`VITE_API_URL` normalizado**: se diagnosticó que `AuthContext.jsx` construye `${origin}/api/auth/login/` (correcto) mientras `useRoboticsApi.js` construía `${origin}/robot-telemetry/...` (sin `/api`), con un fallback distinto (`/api` vs `''`). En el artefacto de Render esto horneaba `https://sigct-backend.onrender.com/robot-telemetry/...`, ruta inexistente en `api/urls.py`. **Cambio quirúrgico en un solo archivo** (`src/frontend/src/hooks/useRoboticsApi.js`): mismo resolver y fallback `''` que AuthContext, con `/api` añadido en la ruta. Ambos consumidores convergen ahora en `/api/...` tanto en dev como en el build de Render. `AuthContext.jsx`, `endpoints.js`, `voiceContext.js`, `DataScienceLab.jsx` y `AIPredictiva.jsx` **no se tocan** (usan otras variables o ya son correctos). Ninguno de los 5 archivos protegidos del corte A+B fue modificado.
- **Build-time**: `VITE_API_URL` se hornea en el bundle; el cambio exige `npm run build` (ya ejecutado). Se verificó con el valor real de `render.yaml` (+ build de producción EXIT 0) y se restauró el artefacto local dev-neutral. `render.yaml` sigue **pausado**, sin push ni deploy.
- **Preparación**: listo para el **Subpaso 2B (Mentoría Viva por Perfil)**, que requiere misión explícita de código propia. UBTN sigue `DISENO`; sin ONNX, sin M2 `single-use`, sin reentrenar M1 y sin mezclar C1 con C0.

**Resultado**: ✅ U1.0 registrado · `VITE_API_URL` coherente entre consumidores · build verificado · candados preservados.

---

#### 📅 **29 de Noviembre 2026 | SUBPASO 2B — MENTORÍA VIVA POR PERFIL (módulo + panel + ruta)**

**Sesión**: arquitectura e implementación modular de Mentoría Viva por Perfil. Rama `feat/ml-vision-audio-pipeline` · HEAD `8386f6a2c6b5be703f2e7a3bffe6fb0d5d217142`. Sin `git add`, commit, push, merge, rebase, stash ni tags nuevos.

- **Módulo de dominio**: `src/frontend/src/mentoria/mentoriaCatalog.js` declara 4 perfiles (agricultor/emprendedor · estudiante/aprendiz · técnico de campo · investigador/ingeniero) con la ruta canónica `necesidad → hardware/recursos → experimento/validación → proyecto productivo`, prerequisitos/acciones, lecturas recomendadas (16 `docId` verificados contra el registry de 51 docs) y estados honestos. Las convenciones `NO_DATA` y `SIN_PUENTE` son de presentación, no del canon de 7 estados.
- **Integración no invasiva**: `MentoriaVivaPanel.jsx` (selector + stepper + chips), `MentoriaVivaPage.jsx` (vista delgada, sin duplicar `TopNav`/`VoiceAssistant`), `index.js` (barrel), ruta aditiva `/mentoria` en `App.jsx` y un único enlace descubridor en `TopNav`. **No se tocaron** los 5 archivos protegidos del corte A+B, `AuthGuard`, `data/`, `benchmark/`, `tools/` ni el registry.
- **Fidelidad al estado real**: S30/telemetría V3 `REAL-LOCAL`; laboratorios/Pyodide `SIM`; S81/S82, UBTN y despliegue UBTN `DISENO`; puente `:8766` `SIN_PUENTE`; sin evidencia publicada = `NO_DATA`. UBTN sigue sin hardware/firmware activo; sin ONNX, sin M2 `single-use`, sin reentrenar M1 y sin mezclar C1 con C0.
- **Documentación**: `docs/PLAN_MAESTRO.md` registra el `supersedes` que supera la nota «mentoría = principio/diseño» en su dimensión de GUI; cero `.md` nuevos. `render.yaml` permanece pausado, sin push ni deploy.

**Resultado**: ✅ Mentoría Viva implementada como módulo/panel/ruta aditiva · estados honestos preservados · build verificado · candados intactos.

---

#### 📅 **29 de Noviembre 2026 | PASO 1 — MENTORÍA VIVA INTERACTIVA (corrección estructural + persistencia)**

**Sesión**: continuación del Subpaso 2B sobre la misma rama `feat/ml-vision-audio-pipeline` · HEAD `8386f6a2c6b5be703f2e7a3bffe6fb0d5d217142`. Sin `git add`, commit, push, merge, rebase, stash ni tags nuevos. No se tocaron puertos, contenedores ni servicios.

- **Corrección 1 — recurso `edge` (antes perdido en silencio)**: `mentoriaCatalog.js` define `REC.edge = { etiqueta: 'Edge Setup · BeagleBone Black (guía)', href: '/knowledge/doc/edge_setup', estado: 'SIM' }`. El `docId` `edge_setup` existe en el registry; el estado `SIM` evita presentar el clúster BBB como evidencia `REAL-LOCAL`. Las tres otras apariciones de `'edge'` son referencias de lectura (`LECT`) y ya eran válidas.
- **Corrección 2 — HTML válido y perfil inicial alineado al canon**: `MentoriaVivaPanel.jsx` separa la selección/expansión del paso (único `<button>` en el encabezado) de los enlaces de recursos y lecturas (contenedor `<div>` hermano), eliminando el `<Link>` anidado. El perfil inicial pasa a `estudiante-aprendiz`; `agricultor-emprendedor` deja de auto-declararse `REAL-LOCAL` y queda como `DISENO` con `notaGobernanza` (objetivo futuro **GATED** CE-02, sin MVP real), conforme a `NAVIGATION_MODEL` §4 y `U1_BLOCKERS_RESOLUTION` §1. Se añade `EstadoChip` por perfil y `aria-pressed`/`aria-expanded`.
- **Corrección 3 — persistencia versionada y checklist honesto**: nuevo módulo `src/frontend/src/mentoria/mentoriaProgress.js` con `PROGRESS_STORAGE_KEY='sigct-mentoria-progress'`, `PROGRESS_SCHEMA_VERSION=1`, saneo fail-closed (descarta versión desconocida, JSON inválido, perfiles/pasos/ids fuera de catálogo) y hook `useMentoriaProgress()`. Cada paso expone 3 ítems de checklist como **auto-declaración local**: marcados se guardan en el navegador, pero **no elevan estados, no validan evidencia y no sustituyen la verificación contra stores vivos** (reservada al Paso 2). Botón «Reiniciar progreso» y aviso explícito en el footer.
- **Verificación**: script de resolución sobre el catálogo → **4 perfiles × 4 pasos · 0 recursos/lecturas perdidos · 3 ítems de checklist por paso · perfil inicial `estudiante-aprendiz` · agricultor `DISENO` con nota**. `npm run build` EXIT 0 en 37,69 s (pasada final), en modo dev-neutral (las 5 cadenas Render del bundle son literales preexistentes de `cloud.js`/docs, no variables horneadas; 0 coincidencias de `Price/${API_BASE}`). El Knowledge Hub empaqueta estos `.md` canónicos vía `import.meta.glob`, por lo que registrar la bitácora desplaza el hash del artefacto; se reporta el resultado del build, no un nombre de bundle que quedaría obsoleto. `git diff --exit-code` sobre los 5 protegidos del corte A+B = 0; 10 hashes críticos (5 protegidos + registry + acta M1/M2 + `VoiceAssistant.jsx` + `voiceContext.js` + `api/urls.py`) coinciden byte-a-byte con HEAD; `render.yaml` permanece sin versionar y `data/`, `benchmark/` y `tools/` sin cambios.
- **Candados preservados**: cero `.md` nuevos, sin operaciones Git de escritura; UBTN sigue `DISENO` sin firmware; sin ONNX, sin M2 `single-use`, sin reentrenar M1 y sin mezclar C1 con C0. Ruta `/mentoria` y los 12 comandos de voz baseline intactos.

**Resultado**: ✅ `/mentoria` queda interactivo y verificable en su propia capa de UI · gobernanza del perfil inicial corregida · build y candados verificados. Sin commit ni push.

---

#### 📅 **29 de Noviembre 2026 | PASO 2 — SONDA DE CAPACIDADES Y DIAGNÓSTICO DETERMINISTA**

**Sesión**: continuación de Mentoría Viva sobre `feat/ml-vision-audio-pipeline` · HEAD `8386f6a2c6b5be703f2e7a3bffe6fb0d5d217142`. Sin `git add`, commit, push, merge, rebase, stash ni tags nuevos. No se tocaron puertos, contenedores ni servicios.

- **Módulo nuevo (puro/aditivo)**: `src/frontend/src/mentoria/mentoriaCapabilities.js` con esquema `mentoria-capabilities-v1`. **No ejecuta `fetch`, no publica en stores, no escribe en localStorage, no eleva a `REAL` y no reescribe `llmUsed`**. Lee solo instantáneas existentes: `useLabStore` (`mathLiveSignal`, `bridgeStatus`, `signalRegistry.huerfano`, `electronicsData`), `visionEvidence` (`useVisionEvidence`), `voiceContext` (`VOICE_ASSIST_BASE`, `VOICE_CONTEXT_VERSION`, `buildVoiceContext`) y `honesty.js` (`HONESTY_STATES`, `honestyMeta`). Descarta `generatedAt` del contexto de voz para conservar determinismo.
- **Cinco capacidades**: `inferencia-vision` · `senal-s35` · `simulacion-laboratorio` · `puente-acustico` · `asistente-voz`, cada una con `{capacidad, estado, fuente, evidencia, accionSugerida}` (más `id`, `ruta` y el `llmUsed` **leído** del origen). Reglas: `NO_DATA` si no hay `inference_executed=true` en la sesión; `SIN_PUENTE` sin transporte verificado (`:8766` / backend `/assist`); `bridgeStatus.connected=true` se reporta como valor heredado y `BRIDGE` como `HUERFANO` del registry, sin declarar ingesta; `REAL` del canon se degrada a `REAL-LOCAL` y cualquier valor desconocido a `NO_DATA`.
- **Integración no invasiva**: `MentoriaVivaPanel.jsx` monta `<DiagnosticoCapacidades /}` con chips de estado y el único CTA hacia `/ai-predictive` cuando la capacidad de visión está `NO_DATA`/`ROTO`. El enlace vive en un `<div>`, nunca dentro de un botón; **`/mentoria` no dispara captura ni inferencia**. `index.js` exporta el esquema, estados, normalizador, meta de chip, función pura y hook.
- **Verificación**: prueba aislada compilada con esbuild (defines dev-neutral de `import.meta.env`) fuera del repo → 5 capacidades · estados base `NO_DATA,NO_DATA,NO_DATA,SIN_PUENTE,SIN_PUENTE` · CTA únicamente en `inferencia-vision` · `REAL_emitido=false` incluso al forzar señal publicada con estado `REAL` y visión ejecutada (`REAL-LOCAL,REAL-LOCAL,SIM,SIN_PUENTE,SIN_PUENTE`) · `determinista=true` (dos llamadas idénticas) · entradas no mutadas (`llmUsed` intacto) · `normalizar(REAL)=REAL-LOCAL` · `normalizar(basura)=NO_DATA`. Estructura del panel: 3 bloques `button`, 0 `<Link>` anidado, 0 llamadas `fetch(` en `src/frontend/src/mentoria/`. `npm run build` EXIT 0 en modo dev-neutral: 1 hit de `mentoria-capabilities-v1` en el bundle y los mismos 5 literales Render preexistentes del Paso 1 (no variables horneadas); el único `Price/${API_BASE}` sigue siendo la frase de esta propia bitácora, no código fuente.
- **Candados preservados**: cero `.md` nuevos (los dos módulos son JS), sin operaciones Git de escritura, `git diff --exit-code` sobre los 5 protegidos del corte A+B y 10 hashes críticos coincidentes con HEAD; `stash@{0}`, tags y `render.yaml` intactos. UBTN sigue `DISENO` sin firmware; sin ONNX, sin M2 `single-use`, sin reentrenar M1 y sin mezclar C1 con C0. Ruta `/mentoria` y los 12 comandos de voz baseline intactos.

**Resultado**: ✅ diagnóstico determinista y de solo lectura integrado en `/mentoria`, sin fetch propio ni elevación de estados · build y candados verificados. Sin commit ni push.

---

#### 📅 **29 de Noviembre 2026 | PASO 3 — FICHA DE PROYECTO Y VOZ CONTEXTUAL ADITIVA**

**Sesión**: continuación de Mentoría Viva sobre `feat/ml-vision-audio-pipeline` · HEAD `8386f6a2c6b5be703f2e7a3bffe6fb0d5d217142`. Sin `git add`, commit, push, merge, rebase, stash ni tags nuevos. No se tocaron puertos, contenedores ni servicios.

- **Ficha determinista (módulo puro)**: `src/frontend/src/mentoria/mentoriaProjectCard.js` (`mentoria-project-card-v1`). Sin `fetch`, sin inferencia, sin `localStorage`, sin publicar en stores y con **`llmUsed:false` fijo**. Toma perfil (`mentoriaCatalog.js`), checklist persistido (`mentoriaProgress.js`), capacidades de solo lectura (`mentoriaCapabilities.js`) y solo emite lecturas con `docId` ya verificados en el registry. Salida congelada: `{perfil, progreso, cadena, lecturas, capacidades, evidencia, pendientes, cta, limitaciones}`. El estado de evidencia se deriva por agregación conservadora (`ROTO → NO_DATA → SIN_PUENTE → DISENO → HUERFANO → REF → SIM → REAL-LOCAL`) y **nunca es `REAL`**; el progreso del checklist se declara por separado como `AUTO_DECLARACION_LOCAL`. Integrado en `MentoriaVivaPanel.jsx` (4 pasos, barra de progreso, lecturas, pendientes/bajo gate y un único CTA a `/ai-predictive`) y exportado desde `index.js`. **La ficha no dispara captura ni inferencia.**
- **Voz aditiva (5 módulos nuevos)**: `services/voiceCommands.js` · `services/voiceProfileContext.js` · `hooks/useVoiceStatusMachine.js` · `components/VoiceStatusBadge.jsx` · `services/voiceTransport.js`. El resolver `mentoria → /mentoria` vive en `voiceCommands.js`, **no en `VOICE_NAV_TARGETS`**: `resolverNavegacionVoz()` llama primero a `resolveVoiceTarget()` del contrato canónico, de modo que los **12 comandos baseline ganan siempre** y jamás se reemplazan. Normaliza acentos y prefijos; `Ir a mentoría viva` y `abre mentoria` resuelven `/mentoria`, mientras `Ir a laboratorios` no entra al vocabulario aditivo. `voiceTransport.js` **delega en el `postVoiceAudio` canónico sin fetch propio**, compone la navegación y publica la traza en un bus local; el badge lee la máquina de estados y ofrece el atajo etiquetado `ADITIVO_CLIENTE`.
- **Intacto por diseño**: `VoiceAssistant.jsx` (`48339cd1f0de`) y `voiceContext.js` (`f8cdd35bf60e`) permanecen hash-idénticos a HEAD. No se reescribió el widget ni se alteró el vocabulario canónico; el mount en `App.jsx` es una sola importación y una sola línea junto al asistente, sin tocar `handleNavigation` ni el `routeMap`. **Límite honesto:** se reporta navegabilidad aditiva de cliente; el servicio `/assist` **no emite aún el token `mentoria`** (soporte backend fuera de alcance). No se afirma voz en vivo, E2E, consola limpia ni regresión visual.
- **Verificación**: prueba aislada con esbuild y defines dev-neutral, fuera del repo → `llmUsed=false` · 4 pasos · 3/12 ítems declarados (25 %) · 7 lecturas únicas · `REAL_emitido=false` · ficha determinista y congelada · `estadoEvidencia(REAL,NO_DATA)=NO_DATA` · `estadoEvidencia(REAL-LOCAL)=REAL-LOCAL` · `cmd_mentoria=/mentoria` · `cmd_baseline=null` · precedencia demostrada (`/labs` con origen `BASELINE_12` frente a transcripción `mentoria`) · contexto de voz determinista con `llmUsed=false` · máquina `SIN_PUENTE → CON_TRAZA → ROTO` · transporte inicial `SIN_PUENTE` · entradas no mutadas · **0 `fetch(`** en los 6 módulos nuevos · panel con 3 bloques `button` y **0 `<Link>` anidado**. `npm run build` EXIT 0 antes y después de la bitácora, modo dev-neutral; el bundle contiene los esquemas `mentoria-project-card-v1` y `sigct-voice-status-machine-v1`, el evento `sigct:voice-additive-command`, los tokens baseline (`advanced-math-v2`, `lab-electronics`) y los mismos 5 literales Render preexistentes. No se fija nombre de artefacto: la bitácora se empaqueta vía `import.meta.glob` y desplaza el hash.
- **Candados preservados**: cero `.md` nuevos (los módulos son JS/JSX), sin operaciones Git de escritura, `git diff --exit-code` sobre los 5 protegidos del corte A+B y 10 hashes críticos coincidentes con HEAD; `stash@{0}`, tags y `render.yaml` intactos. UBTN sigue `DISENO` sin firmware; sin ONNX, sin M2 `single-use`, sin reentrenar M1 y sin mezclar C1 con C0.

**Resultado**: ✅ ficha del proyecto determinista y sin evidencia fabricada · comando `mentoria` navegable por adición con precedencia del baseline · widget y contrato de voz intactos · build y candados verificados. Sin commit ni push.

---

#### 📅 **29 de Noviembre 2026 | RATIFICACIÓN D5-A..D5-D — HOLDOUT AGRÍCOLA `G-3b`**

**Sesión**: registro canónico de la ratificación de Bernardo sobre `feat/ml-vision-audio-pipeline` · HEAD `8386f6a2c6b5be703f2e7a3bffe6fb0d5d217142`. Sin `git add`, commit, push, merge, rebase, stash ni tags nuevos. No se tocaron `data/`, `benchmark/`, `tools/`, Docker, puertos, registry ni los 5 archivos protegidos del corte A+B.

- **Acta**: `docs/ai/AI_R5_HOLDOUT_STRATEGY_REPORT.md` §9.1 conserva su tabla de recomendaciones como snapshot y añade un bloque `supersedes` con la ratificación de Bernardo (2026-11-29): **D5-A** ≥30 muestras/clase (480 totales en 16/16 clases; objetivo 50/clase); **D5-B** captura de campo en colaboración con fitopatólogo / SENA para ground truth; **D5-C** adjudicación por fitopatólogo con **κ ≥0.80**; **D5-D** `HOLDOUT_PASS` con **macro-F1 ≥0.80**, **ninguna clase <0.60** y **ECE ≤0.10**.
- **Estado no elevado**: la ratificación no materializa ni valida evidencia. **`G-3b` sigue ABIERTO** hasta completar y verificar **G3b-1..G3b-8**; `real_world_holdout_v1` permanece **intocable / 0 archivos**. No se captura, mueve, entrena, evalúa ni publica.
- **Candados**: **ONNX sigue dormido** (`AI_BACKEND=tf` por defecto; sin rebuild ni activación). `M1` = baseline oficial congelado; `M2` = challenger sin promoción, sin `single-use` y sin reentrenamiento; UBTN sigue `DISENO`; sin mezcla C1/C0; `render.yaml` pausado.
- **Bitácora aditiva**: `docs/PLAN_MAESTRO.md` registra el mismo `supersedes` sin reescribir las notas de Fase 7/8, Subpaso 2B ni Pasos 1–3. Cero `.md` nuevos (los tres archivos editados ya existían). Sin operaciones Git de escritura.

**Resultado**: ✅ D5-A..D5-D ratificados como gobernanza del holdout agrícola · `G-3b` abierto y holdout vacío · ONNX dormido · hashes, stash, tags y candados preservados. Sin commit ni push.

---

#### 📅 **29 de Noviembre 2026 | `RENDER_YAML_BLUEPRINT_PUBLICATION` — Render bajo `sigctrural@gmail.com`**

**Sesión**: preparación integral y publicación controlada de `render.yaml` sobre `feat/ml-vision-audio-pipeline` · HEAD `4d53ad3c1af3ece154fb7f7d9e8e4d0eeafcb982` (coincide con el tip remoto verificado por `git ls-remote`). Cuenta Render exclusiva: `sigctrural@gmail.com`. **Autorización explícita de Bernardo para commit y push**, vigente solo para esta misión de despliegue.

> **`supersedes` (2026-11-29, aditivo):** el estado «`render.yaml` pausado» del bloque de ratificación D5-A..D5-D se conserva como snapshot de esa decisión y queda **supersedido** por este bloque: el blueprint se publica ahora con commit y push autorizados. D5-A..D5-D, `G-3b` y el holdout no se reabren ni se elevan.

- **Auditoría de producción (solo lectura en `settings.py` / `requirements.txt`)**: `ALLOWED_HOSTS` y `CORS_ALLOWED_ORIGINS` se parsean como listas separadas por coma → se declara un host/origen exacto cada uno. `DATABASE_URL` se inyecta desde `sigct-db` y `dj_database_url` lo consume con `conn_max_age=600, conn_health_checks=True`. `SECRET_KEY` usa `sync: false` y `settings.py` falla cerrado si falta con `DJANGO_DEBUG=false`. `CSRF_TRUSTED_ORIGINS` se declara con el origen exacto del frontend; **honestidad**: `settings.py` aún no lo mapea desde entorno, pero las vistas DRF son `csrf_exempt` con JWT y el admin no se usa cross-origin, así que la API no depende de él hoy. **No se añade `collectstatic` ni WhiteNoise**: no hay `STATIC_ROOT`, ni `WhiteNoiseMiddleware`, ni dependencia `whitenoise`; los assets los sirve el servicio estático separado.
- **Blueprint**: `startCommand` con `--workers 1 --threads 2 --timeout 120` (512 MB del plan free); `healthCheckPath: /api/health/`; `FORWARDED_ALLOW_IPS: "*"` para que `SECURE_SSL_REDIRECT=True` no genere bucle TLS en el healthcheck; `ai_service` fuera de esta etapa; `AI_SERVICE_URL` y `AI_BACKEND` ausentes (`tf` por defecto). Comentario obsoleto de `useRoboticsApi.js` corregido: ya construye `/api/...` sobre una base sin sufijo. Sin M2, sin `single-use`, sin reentrenar M1 y sin mezcla C1/C0.
- **Hash de `render.yaml` tras la edición autorizada**: `c90bac0cfe17d0c935e8a20fb6ca1ad6a30b9ea5` (blob Git). El cambio de hash es esperado y queda reportado explícitamente.
- **Verificaciones pre-push**: `python src/backend/manage.py check` con entorno efímero en subshell (`DJANGO_DEBUG=false`, `SECRET_KEY` temporal, hosts/CORS/CSRF de Render y `DATABASE_URL` de prueba sin conexión) desde venv temporal **fuera del repo** → `System check identified no issues` · EXIT 0. `npm run build` EXIT 0 con `VITE_API_URL=https://sigct-backend.onrender.com` y de nuevo EXIT 0 sin la variable; `dist/` final restaurado dev-neutral. Parser YAML + aserciones del blueprint → OK.
- **Candados**: `git diff --exit-code` sobre los 5 protegidos del corte A+B → 0; 10 hashes críticos coinciden con HEAD (`d45d7fe0f50a`, `48a981dcf828`, `f4348eb53ca7`, `80f0fd38a66f`, `8c1af216eaf6`, `733c2ea19d07`, `334b41ca9650`, `48339cd1f0de`, `f8cdd35bf60e`, `4f355fd245c8`). Cero `.md` nuevos (solo edición aditiva de este canónico). No se tocaron `data/`, `benchmark/`, `tools/`, Docker, puertos, `stash@{0}`, tags ni el registry. UBTN sigue `DISENO`, ONNX dormido y `G-3b` abierto con holdout vacío.
- **Git**: `git add render.yaml docs/MASTERDOC.md` (sin `git add -A`), commit exacto `chore(deploy): configure render.yaml blueprint for sigct-frontend and sigct-backend` y push a `origin feat/ml-vision-audio-pipeline`.
- **Chequeo Render**: no hay CLI `render` ni `RENDER_API_KEY` en el entorno local, por lo que no se puede crear/actualizar el Blueprint por API. Render usa OAuth en navegador: abrir `https://dashboard.render.com/blueprint/new?repo=https://github.com/badolgm/sigcTiArural` **con la cuenta `sigctrural@gmail.com`**, aplicar el blueprint y completar manualmente `SECRET_KEY` (`sync: false`).

**Resultado**: ✅ blueprint auditado, validado y publicado en Git; despliegue en Render pendiente únicamente de la sesión OAuth y del valor de `SECRET_KEY` bajo la cuenta exclusiva autorizada.

---

## Apéndice A: Enlaces y Referencias

### A.1 Ruta de Continuidad Operativa

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\continuity_check.ps1
```

Este flujo valida arranque de servicios principales, salud del backend, salud del microservicio de IA, y ejecución de la suite de tests de dominio.

Fuentes de verdad operativa y técnica:
- [`CONTINUITY_RUNBOOK.md`](CONTINUITY_RUNBOOK.md)
- [`HEXAGONAL_REFACTOR_PLAN.md`](HEXAGONAL_REFACTOR_PLAN.md)
- [`API_REFERENCE.md`](API_REFERENCE.md)
- [`DEPLOYMENT.md`](DEPLOYMENT.md)
- [`PLAN_MAESTRO.md`](PLAN_MAESTRO.md) — roadmap de fases del proyecto, incluida la Fase 9 (expansión de dominio EIARC, planificada)
- [`ADSO_GUIA_TECNICA_REFACTORIZACION_HEXAGONAL_SIGCTIARURAL.md`](ADSO_GUIA_TECNICA_REFACTORIZACION_HEXAGONAL_SIGCTIARURAL.md) — guía de estudio ADSO con la bitácora consolidada de la refactorización hexagonal
- [`UBTN_ARCHITECTURE.md`](UBTN_ARCHITECTURE.md), [`UBTN_ROADMAP.md`](UBTN_ROADMAP.md), [`UBTN_BBB_EDGE_GATEWAY.md`](UBTN_BBB_EDGE_GATEWAY.md) — telemetría biológica UBTN (diseño, Fase U0; sin implementación)
- [`UBTN_INDEX.md`](UBTN_INDEX.md) — índice general de la familia documental UBTN (26 documentos con MISIÓN CRÍTICA), árbol documental y matriz de trazabilidad
- [`UBTN_AUDIT_REVIEW.md`](UBTN_AUDIT_REVIEW.md) — auditoría crítica de la familia UBTN (hallazgos A-1..A-8 y reconciliación)
- [`SIGCTIARURAL_VISION_ALIGNMENT.md`](SIGCTIARURAL_VISION_ALIGNMENT.md) — identidad y no-negociables de la Refactorización Global (Gate U0.5, entrada)
- [`SIGCTIARURAL_DASHBOARD_REIMAGINED_V2.md`](SIGCTIARURAL_DASHBOARD_REIMAGINED_V2.md) — spec visual del dashboard reimaginado (sin código)
- [`SIGCTIARURAL_REFACTORING_AUDIT.md`](SIGCTIARURAL_REFACTORING_AUDIT.md) — auditoría crítica de la refactorización global
- [`SIGCTIARURAL_PRESERVATION_STRATEGY.md`](SIGCTIARURAL_PRESERVATION_STRATEGY.md) — qué se preserva/protege (Regla Suprema: NADA DESAPARECE)
- [`SIGCTIARURAL_COMPONENT_MAP.md`](SIGCTIARURAL_COMPONENT_MAP.md) — inventario verificado del filesystem
- [`SIGCTIARURAL_EVOLUTION_MATRIX.md`](SIGCTIARURAL_EVOLUTION_MATRIX.md) — evolución por módulo (actual→futuro→compatibilidad→riesgo→prioridad)
- [`SIGCTIARURAL_NAVIGATION_EVOLUTION.md`](SIGCTIARURAL_NAVIGATION_EVOLUTION.md) — navegación aditiva sin romper hábitos
- [`SIGCTIARURAL_IMPLEMENTATION_READINESS.md`](SIGCTIARURAL_IMPLEMENTATION_READINESS.md) — qué está listo / qué no (checklist U1)
- [`SIGCTIARURAL_PRESERVATION_AUDIT.md`](SIGCTIARURAL_PRESERVATION_AUDIT.md) — auditoría crítica de preservación (PA-01..PA-12)
- [`SIGCTIARURAL_FRONTEND_MIGRATION_PLAN.md`](SIGCTIARURAL_FRONTEND_MIGRATION_PLAN.md) — transición a la Dashboard Ganadora (7 fases: rutas congeladas, feature flags, rollback)
- [`SIGCTIARURAL_COMPONENT_MIGRATION_MATRIX.md`](SIGCTIARURAL_COMPONENT_MIGRATION_MATRIX.md) — clasificación PRESERVAR/AMPLIAR/MOVER/DEPRECAR/NO TOCAR de `src/frontend/src/**`
- [`SIGCTIARURAL_PAGE_MAPPING.md`](SIGCTIARURAL_PAGE_MAPPING.md) — mapa exacto página actual → página futura
- [`SIGCTIARURAL_DASHBOARD_GAP_ANALYSIS.md`](SIGCTIARURAL_DASHBOARD_GAP_ANALYSIS.md) — Dashboard actual vs Ganadora (existe/falta/sobra/ampliar, sin eliminar)
- [`SIGCTIARURAL_ROUTE_EVOLUTION.md`](SIGCTIARURAL_ROUTE_EVOLUTION.md) — inventario de rutas, evolución aditiva y redirects
- [`SIGCTIARURAL_HARDWARE_CATALOG_IMPLEMENTATION_PLAN.md`](SIGCTIARURAL_HARDWARE_CATALOG_IMPLEMENTATION_PLAN.md) — plan del Hardware Catalog (preserva BBB, incorpora ESP32/STM32/Arduino/RPi/Jetson/FPGA/MiniPC)
- [`SIGCTIARURAL_LAB_PRESERVATION_STRATEGY.md`](SIGCTIARURAL_LAB_PRESERVATION_STRATEGY.md) — preservación por área (7): nada queda huérfano
- [`SIGCTIARURAL_MIGRATION_AUDIT.md`](SIGCTIARURAL_MIGRATION_AUDIT.md) — auditoría mínima de la transición (riesgos R-01..12, dependencias ocultas, decisiones bloqueantes)
- [`SIGCTIARURAL_U1_GO_NO_GO.md`](SIGCTIARURAL_U1_GO_NO_GO.md) — auditoría final del gate U1 (veredicto NO GO documentado + checklist de paso)
- [`SIGCTIARURAL_U1_BLOCKERS_RESOLUTION.md`](SIGCTIARURAL_U1_BLOCKERS_RESOLUTION.md) — resolución de los 6 bloqueantes (D-A/D-B/D-C/D-D/D-A-7/R-13) → GO CON CONDICIONES
- [`SIGCTIARURAL_U1_BOOTSTRAP.md`](SIGCTIARURAL_U1_BOOTSTRAP.md) — plan de ejecución U1.1-U1.4 (primer archivo, snapshot, pruebas manuales, rollback) → GO para U1.1
- *EIARC_Documento_Maestro_Modelo_Negocio.pdf* — **Documento no disponible en este repositorio** (documento de modelo de negocio y posicionamiento comercial de EIARC; fuera del alcance técnico de este MASTERDOC, referenciado aquí solo para trazabilidad)

### A.2 Documentos Principales del Proyecto (Autoría y Repositorio)

- Gómez Montoya, B. A. (2026). *EIARC: Ecosistema de Inteligencia Artificial y Robótica para el Campo – Documento Maestro de Modelo de Negocio y Dirección Técnica*. SENA - Regional Magdalena.
- Gómez Montoya, B. A. (2026). *SIGC&T RURAL: Sistema Integrado de Gestión del Conocimiento y Tecnología Rural* (Documento de Sustentación v6.0). SENA.
- Gómez Montoya, B. A. (2026). *sigcTiArural: Sistema Integral de Gestión del Conocimiento y la Tecnología para el Fortalecimiento de la Investigación en Entornos Rurales*. Repositorio de GitHub. https://github.com/badolgm/sigcTiArural.git

### A.3 Fundamentos de Arquitectura de Software y Refactorización

- AWS Prescriptive Guidance. (2026). *Hexagonal architecture pattern*. Amazon Web Services. https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/hexagonal-architecture.html
- Benito, T., & Barrientos, A. (2024). An Intelligent Human–Machine Interface Architecture for Long-Term Remote Robot Handling in Fusion Reactor Environments. *Applied Sciences, 14*(11), 4814. https://doi.org/10.3390/app14114814
- Cockburn, A., & Garrido de Paz, J. M. (2024). *Hexagonal Architecture Explained*.
- Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Patrones de diseño: Elementos de software orientado a objetos reutilizable*. Addison-Wesley.
- GeeksforGeeks. (2026, 14 de mayo). *Hexagonal Architecture - System Design*. https://www.geeksforgeeks.org/system-design/hexagonal-architecture-system-design/
- Martin, R. C. (2017). *Clean Architecture: A Craftsman's Guide to Software Structure and Design*. Prentice Hall.
- Pressman, R. S. (2010). *Ingeniería del software: Un enfoque práctico* (9.ª ed.). McGraw-Hill.
- Wikipedia contributors. (2026, 11 de mayo). Hexagonal architecture (software). En *Wikipedia, The Free Encyclopedia*. https://en.wikipedia.org/wiki/Hexagonal_architecture_(software)
- Woltmann, S. (2023, 18 de enero). *Hexagonal Architecture – What Is It? Why Use It?* HappyCoders.eu. https://www.happycoders.eu/software-craftsmanship/hexagonal-architecture/

### A.4 Telemetría IoT y Ganadería de Precisión (PLF) — soporte bibliográfico de la Sección 3.2 (planificado)

- Asset Track Pro. (2026). *LoRaWAN for Livestock Monitoring and Mobile Systems*. https://assettrackpro.com/product/lorawan-for-livestock-monitoring-and-mobile-systems/
- Ding et al. (s.f.). Advancing precision livestock farming: integrating artificial intelligence and emerging technologies for sustainable livestock management. *PMC*. https://pmc.ncbi.nlm.nih.gov/articles/PMC13057718/
- LoRa Alliance. (2020, noviembre). *The farming of tomorrow is already here: How LoRaWAN® technology supports smart agriculture & precise animal production*. https://lora-alliance.org/wp-content/uploads/2020/12/THE-FARMING-OF-TOMORROW-IS-ALREADY-HERE-HOW-LoRaWAN%C2%AE-TECHNOLOGY-SUPPORTS-SMART-AGRICULTURE-PRECISE-ANIMAL-PRODUCTION.pdf
- Mindray Animal Medical. (2026). *TMS30 Vet Veterinary Telemetry System*. https://www.mindrayanimal.com/en/product/TMS30_Vet
- Mohapatra, H. (2025). A LoRa-IoT Framework with Machine Learning for Remote Livestock Monitoring in Smart Agriculture. *arXiv*. https://arxiv.org/abs/2510.07322v1
- Nowak, P., Costa, H., & Horvath, I. (2025). Smart Livestock Monitoring Using IoT and Biosensor Technologies. *Indo-American Journal of Agricultural and Veterinary Sciences*. https://iajavs.org/index.php/iajavs/article/download/166/154
- Proulx, R., & Nowatzki, J. (2026). *Basics of LoRa Technology for Crop and Livestock Management*. NDSU Agriculture. https://www.ndsu.edu/agriculture/extension/publications/basics-lora-technology-crop-and-livestock-management
- Rutten, C. J., Velthuis, A. G. J., Steeneveld, W., & Hogeveen, H. (2013). Invited review: Sensors to support health management on dairy farms. *Journal of Dairy Science, 96*(4), 1928-1952.
- Schirmann, K., Chapinal, N., Weary, D. M., Heuwieser, W., & von Keyserlingk, M. A. G. (2016). Rumination and its relationship to feeding and lying behavior in Holstein dairy cows. *Journal of Dairy Science, 95*(6), 3212-3217.
- Semtech Corporation. (2019). *Monitoring Cattle in Real Time: Semtech's LoRa Enables Smart Agriculture*. https://www.semtech.com/uploads/technology/LoRa/appbriefs/Semtech-UseCase-SmartAgriculture-Chipsafer_101019(WEB).pdf

### A.5 Inteligencia Artificial y Datos Científicos

- Bhadra, M. (2024). *Agriculture and farming dataset* [Conjunto de datos]. Kaggle. https://www.kaggle.com/datasets/bhadramohit/agriculture-and-farming-dataset
- Hughes, D. P., & Salathé, M. (2015). An open access repository of images on plant health to enable the development of mobile disease diagnostics. *arXiv*.
- Sandler, M., et al. (2018). MobileNetV2: Inverted Residuals and Linear Bottlenecks. *CVPR 2018*.
- Suvroo. (2024). *AI for sustainable agriculture dataset* [Conjunto de datos]. Kaggle. https://www.kaggle.com/datasets/suvroo/ai-for-sustainable-agriculture-dataset

### A.6 Análisis de Mercado (referencia para el modelo de negocio en documento separado)

- Fortune Business Insights. (2026). *Veterinary Telemetry Systems Market Size, Share, Forecast, 2034*. https://www.fortunebusinessinsights.com/industry-reports/veterinary-telemetry-systems-market-100689
- ReAnIn. (2026). *Veterinary Telemetry Systems Market Size & Share Analysis - Growth Trends And Forecast (2025 - 2032)*. https://www.reanin.com/reports/veterinary-telemetry-systems-market
- TechSci Research. (2026). *Veterinary Telemetry Systems Market - Global Industry Size, Share, Trends, Opportunity, and Forecast, 2031F*. https://www.techsciresearch.com/report/veterinary-telemetry-systems-market/17612.html

### A.7 Normatividad y Entorno Nacional (Colombia)

- Departamento Administrativo Nacional de Estadística (DANE). (s.f.). *Estadísticas por tema*. https://www.dane.gov.co/index.php/estadisticas-por-tema
- Ministerio de Tecnologías de la Información y las Comunicaciones (MinTIC). (2025). *Sector TIC analiza retos y desafíos para la conectividad en las regiones en Conecta Colombia 2025*. https://mintic.gov.co/portal/inicio/Sala-de-prensa/Noticias/401713:Sector-TIC-analiza-retos-y-desafios-para-la-conectividad-en-las-regiones-en-Conecta-Colombia-2025
- Ministerio de Agricultura y Desarrollo Rural (Agronet). (s.f.). *Agricultura de precisión: más eficiente y amigable con el campo*. https://agronet.gov.co/noticias/agricultura-de-precision-mas-eficiente-y-amigable-con-el-campo

---

## 37. Bitácora de Sesión — 2026-10-02 (CMSC / MMC / IA Acústica)

> Entrada anexada conforme a la regla append-only. Estado detallado y consolidado en `Documentacion/Arquitectura/CMSC_SESSION_CLOSEOUT_2026_10_02.md`.
> Fecha/hora local: 2026-10-02 · 22:29 (America/Bogota, UTC-05:00). Rama `feature/cmsc-f3c-v1-implementation`, HEAD `83b6089`, 5 commits sin push.

### 37.1 Resumen ejecutivo
Jornada de consolidación del frente CMSC/MMC: identidad visual del Motor de Modelado Científico (Hero + dominancia), construcción y versionado del Scientific Workbench V6 con motor JSXGraph vendorizado, documento canónico del workbench, saneo del árbol de Git en 5 commits atómicos y corrección del instrumento espectral que no dibujaba. En paralelo (SOLO diseño) se produjo el cuerpo documental completo de IA Acústica (features, datasets, modelo, integración S81/S82, roadmap) más un notebook de diseño no ejecutado. Sin cambios de backend, Docker, Knowledge Hub ni IA productiva.

### 37.2 Logros cerrados
1. **CMSC Hero** — `MmcHero.jsx` (309 px), centro visual del dashboard científico.
2. **Dashboard Balance** — rebalanceo del layout CMSC; `App.jsx` con 15 rutas intactas.
3. **Hero Dominance** — Hero 309 / Zona 271 (ratio 1.14) / ACP 152 / Río 83 / scroll 403 px.
4. **MMC Workbench V6** — JSXGraph vendorizado (mismo origen + licencias), parser, contrato de workspace, tema y componentes dock.
5. **Limpieza Git** — `.gitattributes`, backup local (mover, no borrar), árbol limpio, 5 commits atómicos.
6. **Fix `SpectralAnalysisInstrument`** — canvas espectrales operativos (causa raíz: contextos 2D `null` antes del montaje del canvas).
7. **Diseño IA Acústica** — 8 documentos + 1 notebook (features `acoustic.feat.v2` de 22; datasets; benchmark; integración S81/S82; roadmap).

### 37.3 Métricas relevantes
- Hero 309 px · Zona 271 px · ratio 1.14 · ACP 152 px · Río 83 px · scroll 403 px.
- Build de producción ✓ ~31,36 s; runtime sin errores.
- `SpectralAnalysisInstrument`: píxeles opacos de canvas 0 → 86.400 / 86.400 / 259.200.
- 5 commits · 36 archivos · +5535 / −537 líneas.

### 37.4 Commits relevantes
- `07fa2a5` feat(cmsc): MMC Hero, dashboard rebalance and hero dominance.
- `cd3dfc3` feat(mmc): Workbench V6 with vendored JSXGraph engine.
- `1dbe3da` docs(mmc): Workbench V1 architecture and project status.
- `fd13e18` refactor(cmsc): modeling cell + governance instrumentation.
- `83b6089` fix(cmsc): spectral instrument canvases from live FFT.

### 37.5 Pendiente y siguiente misión
- **Pendiente documental:** 15 docs IA Acústica (incluidos `AI_ACOUSTIC_DATASET_GOVERNANCE_V1.md`, `AI_ACOUSTIC_HYBRID_DATASET_STRATEGY_V1.md`, `AI_ACOUSTIC_REFERENCE_LAYER_ARCHITECTURE_V1.md`, `AI_ACOUSTIC_REFERENCE_DATASET_CATALOG.md`, `AI_ACOUSTIC_REFERENCE_INGESTION_PLAN_V1.md`, `AI_ACOUSTIC_H3_EXECUTION_READINESS_V1.md`, `AI_ACOUSTIC_H3_DECISION_PACKAGE_FINAL.md`) + `notebooks/CMSC_AI_ACOUSTIC_V1.ipynb` **untracked** (commit solo con orden explícita).
- **Siguiente misión P1:** `CMSC_DATA_LOGGER_V1` (captura acústica aditiva, local-only, sin tocar backend/KH); luego P2 `SIGCT_RURAL_ACOUSTIC_DATASET_V1`, P3 S81 (`DISENO`), P4 S82 (`DISENO`).
- **Pendiente por diseño:** decisión benchmark M1 vs M2; canonización del diseño V2 del workbench (GeoGebra/Pyodide).

---

## 38. `CMSC_DATASET_GOVERNANCE_AND_STRUCTURE_V1` — dataset acústico de diseño a preparación real (2026-10-04 · 04:02)

> Rama `feature/cmsc-f3c-v1-implementation` · HEAD `83b6089` (sin commits de esta misión) · **cero código tocado**.
> Canónico: `docs/AI_ACOUSTIC_DATASET_GOVERNANCE_V1.md` (510 líneas).

### 38.1 Qué se hizo

1. **Auditoría (FASE 1)** de `docs/AI_ACOUSTIC_DATASET_V1_DESIGN.md` contra arquitectura, feature map, S30 y el dataset agrícola. Resultado: **14 observaciones** — 5 🔴, 6 🟠, 3 🟡/🟢.
2. **Estructura real (FASE 2):** `data/datasets/sigct_rural_acoustic/v1/` = **46 directorios · 20 archivos**, **fuera de git** (política `/data/` de `.gitignore:68`).
3. **Gobernanza (FASE 3):** `schema.json` v1.3.0 (**42 columnas** = 30 obligatorias + 9 opcionales + 3 derivadas; D5: `partition=reference`, `source=audioset`) · `metadata.csv` (**0 filas**) · `labels.csv` (9 clases + binding `class_id`↔`dir_name`) · `manifest.csv` derivado · `places.csv` opcional · **5 manifiestos YAML** · `split_lists/` con reporte `NO_EJECUTADO` · `dataset_card.md` · `CHECKSUMS.sha256` · `README.md`.
4. **Gates (FASE 4):** `G-DS-1..6` reescritos con **criterio verificable + verificador + evidencia esperada**, más `AC-1..AC-10` (ingesta) y `SG-1..SG-5` (split). Estado **0/6 cerrados**.
5. **Plan de captura (FASE 5):** piloto de **100 muestras** sobre las 8 clases vivas, con cupos 12/12/12/13/13/13/13/12.
6. **Documentación (FASE 6):** este §38 · `docs/CONTINUITY_MASTER.md` §7 · `AGENTS.md` (Estado git + IA Acústica + Cómo retomar).

### 38.2 Hallazgos que cambian el diseño anterior

| ID | Hallazgo | Resolución |
|---|---|---|
| **OBS-04** | El diseño decía "~65 frames"; el cálculo da **63** sin padding, 64 con padding (3,0 s × 44.100, `N_FFT=4096`, `hop=2048`) | Corregido en el contrato de clip |
| **OBS-06** | El navegador entrega 48 kHz, no 44,1 kHz; el diseño no lo declaraba | `capture_source_rate` + `resample_method` **obligatorios** |
| **OBS-09** | `window_schema` sin aprobar = **dimensión de entrada de S81 sin decidir** | Columna obligatoria + decisión **D-1** escalada |
| **OBS-11** | G-DS-6 exigía acuerdo inter-anotador pero el esquema no tenía campo para él | `review_annotator_id` + `agreement` (κ ≥ 0,70) |
| **OBS-01/02** | La misión pedía una estructura distinta a la del diseño, y omisión de split lists, holdout y checksums | Canónico = misión; artefactos retenidos porque los exigen G-DS-3/G-DS-4 |
| **OBS-03** | Directorio `desconocido/` vs `class_id` `ruido_desconocido` | Binding explícito en `labels.csv` y `schema.json` (D-3) |
| **OBS-14** | No había estado de dataset legible por máquina | `dataset_state`: `PREPARADO_VACIO → CAPTADO_INICIAL → CURADO → SPLITEADO → PUBLICADO` |

### 38.3 Clip contract congelado

WAV PCM 16-bit · mono · 44.100 Hz · 3,0 s · `N_FFT=4096` · `hop=2048` · **63 frames** · ≈264.644 B/clip.
Split 70/15/15 con `seed=42`, agrupado por `(session_id, place_id)`; `holdout/real_world_holdout_v1/` reservada.

### 38.4 Estado

- **`PREPARADO_VACIO` · 0 muestras · 0/6 gates cerrados.** El dataset **no es todavía un activo científico**.
- **S30 = `REAL-LOCAL`** (sin cambios) · **S81 = `DISENO`** · **S82 = `DISENO`**.
- Sin commits, sin push, `stash@{0}` intacto. 14 entradas en `git status`: 3 modificados (docs) + 11 untracked.

### 38.5 Decisiones pendientes de Bernardo

**D-1 `window_schema`** (44 dims mean+std vs voto por frame vs `none`) · **D-2** umbral near-duplicate · **D-3** unificar `class_id`/`dir_name` · **D-4** erratas en el diseño original.

**D-1 es la urgente:** sin ella no cierra G-DS-1 y S81 no tiene dimensión de entrada. Recomendación del análisis: **44 dims** (`acoustic.feat.window.v1` = mean + std de las 22 features).

> **`supersedes` (2026-11-29, aditivo):** este §38.5 es el snapshot de la misión de 2026-10-04. Las cuatro decisiones están **cerradas**: D-1 = `acoustic.feat.window.v2` (44 dims, aprobada 2026-10-04, revisada 2026-10-05), D-2 = 0.98 provisional con protocolo de calibración, D-3 = binding permanente `dir_name=desconocido` ↔ `class_id=ruido_desconocido` (**uniformizar está prohibido**), D-4 = §14 de erratas publicado. Fuente vigente: `docs/AI_ACOUSTIC_DATASET_GOVERNANCE_V1.md` §7/§11. El estado «`PREPARADO_VACIO` · 0 muestras» del §38.4 queda **supersedido** por `CAPTADO_INICIAL` con 281 `accepted,pass` / 9 `quarantine`; los gates no se elevan por ese conteo y S81/S82 siguen `DISENO`.

### 38.6 Siguiente misión

**`CMSC_DATA_LOGGER_V1`** — logger + piloto de 100 muestras (12/12/12/13/13/13/13/12 · 152 vacantes · 16 sesiones · ≥3 `place_id` · 100 % doble revisión).
**El piloto NO cumple G-DS-2** (100 ≠ 150/clase): valida logger + QC + split + anotación antes de capturar en masa.
`lluvia` queda reprogramada: **no se simula con aspersor** (sería dato falso).

## 39. `CMSC_ORCHESTRATION_V2_CANONICAL_DESIGN` — destino oficial del Logger acústico (2026-10-04)

> Entrada append-only. Diseño documental únicamente: sin implementación, cambios frontend, rutas, componentes, entrenamiento, commit ni push. Documento canónico: `Documentacion/Arquitectura/CMSC_ORCHESTRATION_V2_DESIGN.md`.

### 39.1 Decisión aprobada

`CMSC_DATA_LOGGER_V1` será una **etapa integrada a la Zona de Orquestación Científica existente dentro de `/dashboard-cmsc`**. No será página, laboratorio, dashboard ni aplicación independiente. `127.0.0.1:8765` fue un servidor temporal de prueba, descartado como arquitectura o destino productivo.

### 39.2 Flujo oficial

**S30 → Logger → Dataset → Validación → S81 → S82 → Knowledge Hub.** S30 permanece como productor REAL-LOCAL; el Logger captura y agrega metadata; el Dataset retiene muestras y evidencia; S81/S82 siguen `DISENO` hasta cumplir sus gates; Knowledge Hub recibe evidencia gobernada, no WAV crudos por defecto. El Logger no entrena, clasifica ni ejecuta ACP.

### 39.3 Auditoría visual y conservación

- Se conservan Hero MMC, instrumento S30, río científico global, explorador, inferencia/benchmark agrícolas, puertas de laboratorios, Knowledge Hub y Gobernanza.
- La zona actual (Resumen del Río + ACP) no presenta el flujo ni Dataset acústico. El río global permanece; no se duplica dentro de la zona.
- La captura probada (sesión, clase, metadata, duración exacta, micrófono, cola, WAV/JSON, QC, hash, features y motivos de cuarentena/rechazo) se integra como etapa expandible; detalles QC/features/manifiesto quedan plegables.
- `ModelPredictCell` y `BenchmarkCell` son agrícolas y no se reutilizan como S81 ni benchmark acústico. LabDoors se compacta conceptualmente a destinos contextuales; el acceso global al KH permanece.

### 39.4 Estado real al corte

S30 `REAL-LOCAL`; Dataset `PREPARADO_VACIO` (0 WAV, 0 filas); `window_schema` 44 dims aprobado; G-DS-1 `FAIL` por siete mids AudioSet sin verificar; G-DS-2..G-DS-6 `PENDING`; S81/S82 `DISENO`; Ledger/evidencia acústica en diseño. La ingesta CLI aún no consume el manifiesto web ni devuelve un resultado a la interfaz: paquete descargado no equivale a Dataset actualizado.

### 39.5 Restricciones para implementación futura
> **VISUAL FREEZE APPROVED · 2026-10-04 21:51:22 UTC-05:00.** La distribución visual de la Zona de Orquestación Científica V2 queda congelada según `Documentacion/Arquitectura/CMSC_ORCHESTRATION_V2_DESIGN.md` §12. Diseño únicamente; no autoriza implementación.

### Roadmap técnico — `CMSC_ORCHESTRATION_V2_IMPLEMENTATION_PLAN` (2026-10-04 · 21:58:24 UTC-05:00)

Plan documental, no implementación. Secuencia: **F1 Integración visual mínima → F2 Logger conectado → F3 Dataset operativo → F4 Gates → F5 S81 → F6 S82**. Gates de salida obligatorios y dependencias S30 PCM read-only, handoff CLI/Dataset, split/holdout y métricas/artefactos validados. G-DS-6 permanece `PENDING` sin etiquetas individuales y Cohen κ real. S81/S82 no dejan `DISENO` antes de sus respectivos gates. El plan completo y sus criterios están en `Documentacion/Arquitectura/CMSC_ORCHESTRATION_V2_DESIGN.md` §13. Cada implementación requiere misión explícita. Sin frontend, commit o push en esta misión.

### Hito oficial — `CMSC_ORCHESTRATION_V2` (2026-10-04 · 22:06:34 UTC-05:00)

**Estado: APROBADO.** Cierre oficial de diseño y transición a la siguiente misión; la Fase 1 aún no ha comenzado.

- Visual Freeze: **APROBADO**. Arquitectura: **APROBADA**. Logger acústico: **APROBADO/VALIDADO** en prototipo y pruebas.
- Ubicación oficial: Zona de Orquestación Científica. Ruta oficial: `/dashboard-cmsc`.
- `127.0.0.1:8765`: **VALIDACIÓN TEMPORAL**, descartado como arquitectura final, producto y ruta.
- Flujo oficial: **S30 → Logger → Dataset → Validación → S81 → S82 → Knowledge Hub**.
- Estado: S30 `REAL-LOCAL`; Dataset `PREPARADO_VACIO`; S81/S82 `DISEÑO`; Knowledge Hub operativo como Hub documental; Zona V2 congelada.
- Próxima misión: `CMSC_ORCHESTRATION_V2_PHASE_1_IMPLEMENTATION`. El alcance es integración visual dentro de la zona existente. No modificar Hero, S30, Workbench, Benchmark, ACP ni Knowledge Hub sin misión explícita.
- Canon de referencia: `Documentacion/Arquitectura/CMSC_ORCHESTRATION_V2_DESIGN.md` §§12–14. Sin implementación, commit ni push en este hito.

Debe definirse antes un contrato S30 de captura PCM de solo lectura para evitar un segundo permiso/captura; no asumir que frames FFT suavizados reconstruyen WAV. La integración debe presentar estados operativos separados de los estados de honestidad y nunca mostrar progreso/gates inferidos. Roadmap recomendado: congelar contratos → superficie Zona V2 → captura+handoff verificable → Dataset/gates → S81/S82/KH por gates. Cada etapa requiere misión y autorización explícitas.

---

## 40. Revisión `acoustic.feat.v2` — corrección de la feature 21 (2026-10-05)

Decisión de gobernanza ejecutada sobre el contrato de features del dataset acústico. **No es una fase del roadmap V2**: es una corrección de un defecto numérico detectado en la única dimensión de entrada que S81 habríawowindowsconsumido.

**Defecto.** La feature 21, `profileEntropy`, se calculaba sobre `db[i]²` (un dBFS —magnitud logarítmica— al cuadrado, que no es potencia) y repartía 96 bandas de 21 bins fijos sobre 2048 bins, **descartando los 32 bins de 21,71–22,05 kHz**. Consecuencia medida: el silencio digital puntuaba 1,0000 y el ruido blanco 0,9979, valores indistinguibles. Una feature que no separa el silencio del ruido no puede alimentar un clasificador.

**Corrección.** `acoustic.feat.v2` usa `magnitudes[i]²` (potencia lineal) y bandas con bordes fraccionarios que cubren los 2048 bins. Silencio 0,0000 · tono 1 kHz 0,0000 · blanco 0,9901 · rosa 0,5143.

**Alcance acotado.** `acoustic.feat.v1` y `window.v1` quedan **CONGELADOS**, no borrados: sirven solo para reproducir artefactos históricos. De las 44 dims cambian **2** (`mean_profileEntropy` índice 21, `std_profileEntropy` índice 43); las otras 42 y los 22 nombres de feature son idénticos. `analyzeFrame` no se toca y la paridad con S30 sigue intacta.

**Estado tras la revisión.** `schema.json` 1.3.0 (D5, `partition=reference` + `source=audioset`) con `feature_schema: acoustic.feat.v2` y `features/acoustic_features_v2.csv` (un CSV por versión). La raíz del dataset **se conserva en `v1`** solo porque `metadata.csv` tiene 0 filas: no hay artefacto v1 que versionar; en la primera captura pasará a `v2`. **G-DS-1 sigue `FAIL`** por los 7 mids `UNVERIFIED` — la corrección del esquema no cierra ninguna gate. Dataset sigue `PREPARADO_VACIO`, S81/S82 siguen `DISEÑO`, sin commit ni push.

**Bugs de logger corregidos en la misma auditoría.** **BUG B** `meanAbs` → `meanPower` (nombre falso; el valor no cambia). **BUG C** `features` regenera también la cache de envelopes de AC-9, que antes solo mantenía `ingest`. **BUG D** G-DS-1 bloqueaba con `labels.csv` ausente, con ≠9 clases, sin `dir_name` o con `class_id` fuera de taxonomía: antes pasaba como falso verde. Cobertura: **76/76** pruebas + **21/21** selftest.

Detalle completo: `docs/AI_ACOUSTIC_DATASET_GOVERNANCE_V1.md` §7.1 y `docs/AI_ACOUSTIC_FEATURE_MAP.md` §5.

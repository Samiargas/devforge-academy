# SPEC.md — Especificación SDD de DevForge Academy

> [!IMPORTANT]
> **Documento Fuente de Verdad (SDD — Spec-Driven Development)**
> Esta especificación consolida las **100 respuestas afirmativas** del cuestionario SDD (`REQ-001` a `REQ-100`). Ninguna funcionalidad debe implementarse fuera de los contratos aquí definidos. Al aprobar el plan, este documento se copiará a `/specs/SPEC.md` dentro del proyecto en `C:\Users\ACER\.gemini\antigravity\scratch\devforge-academy`.

---

## 1. Visión del Producto y Estrategia de Entrega

**DevForge Academy** es una plataforma web/PWA bilingüe (español principal + inglés) de aprendizaje interactivo de desarrollo de software desde nivel cero hasta nivel avanzado, construida con enfoque **SDD**, ejecución segura de código en navegador, tutoría con IA (Gemini API con degradación elegante), gamificación completa, comunidad y arquitectura monorepo lista para producción.

De acuerdo con **REQ-099 (MVP primero e iteración incremental)**, todos los requisitos quedan formalizados desde hoy en el SDD y organizados en **3 fases de entrega**:

| Fase | Objetivo | Alcance clave |
|---|---|---|
| **Fase 1 — MVP Completo y Jugable** | Entregar una plataforma 100% funcional, instalable, verificable y desplegable desde el primer día | Monorepo (`apps/web`, `apps/api`, `apps/sandbox`, `packages/shared`, `content/courses`), 8 rutas estructuradas con **Ruta 1 (Fundamentos) + módulos base en las otras 7 rutas** en MDX, test de nivelación, editor integrado (Monaco/CodeMirror) con ejecución sandboxed de JS/TS y Python (Pyodide), tests unitarios automáticos de ejercicios, quizzes, pistas/soluciones, tutor IA Gemini (con modo sin API key), XP/niveles/rachas/badges/dashboard/flashcards SM-2/notas/marcadores/metas/certificado descargable, dark/light mode, vista dividida, `Ctrl+K`, `Ctrl+Enter`, onboarding, modo invitado + auth email/password (HttpOnly cookies) + OAuth stubs/ready + roles + import/export JSON, comentarios/soluciones/notificaciones/leaderboard, admin básico, OpenAPI/Swagger, SQLite→PostgreSQL (Prisma), Docker, Vitest + Playwright + CI. |
| **Fase 2 — Profundización Multi-Lenguaje y Comunidad Avanzada** | Ampliar ejecución de lenguajes compilados y experiencia social/comercial | Runner remoto en contenedores aislados para Java/C#/Go/C++, entrevista técnica simulada por voz/chat avanzado, notificaciones por email SMTP/Resend, pagos/suscripciones freemium (Stripe webhook ready), perfiles públicos SEO indexables. |
| **Fase 3 — Escala y Operación Completa** | Operación multi-región y analítica avanzada | Sincronización conflict-free offline→cloud completa, panel de analíticas de instructores, generación automática de rutas y evaluación adaptativa con IA. |

---

## 2. Matriz de Trazabilidad SDD (`REQ-001` – `REQ-100`)

### Bloque 1: Alcance y Público Objetivo
| ID | Requisito | Fase |
|---|---|---|
| `REQ-001` | Soporte para principiantes desde cero (ruta guiada sin conocimientos previos) | Fase 1 |
| `REQ-002` | Contenido de nivel intermedio (Frontend, Backend, BD, Git) | Fase 1 |
| `REQ-003` | Contenido de nivel avanzado (Algoritmos, Arquitectura Limpia, SOLID, TDD/SDD) | Fase 1 |
| `REQ-004` | Español (`es`) como idioma principal por defecto | Fase 1 |
| `REQ-005` | Soporte multi-idioma (`es` y `en`) con selector en UI | Fase 1 |
| `REQ-006` | Aplicación web moderna accesible desde navegador | Fase 1 |
| `REQ-007` | PWA instalable (`manifest.webmanifest`, íconos, Service Worker) | Fase 1 |
| `REQ-008` | Modo offline para lectura de lecciones cacheadas y persistencia local | Fase 1 |
| `REQ-009` | Modelo freemium / planes de suscripción (estructura de planes y gating en modelo de datos; pasarela lista para activar) | Fase 1 (modelo/UI) / Fase 2 (cobro) |
| `REQ-010` | Panel de administración para crear/editar cursos, módulos y lecciones | Fase 1 |

### Bloque 2: Rutas de Aprendizaje y Currículo
| ID | Requisito | Fase |
|---|---|---|
| `REQ-011` | Organización en rutas de aprendizaje secuenciales (`Path -> Module -> Lesson`) | Fase 1 |
| `REQ-012` | Ruta 1: Fundamentos de Programación (completa y jugable en seed data) | Fase 1 |
| `REQ-013` | Ruta 2: Desarrollo Frontend (HTML, CSS, JS/TS, React) | Fase 1 |
| `REQ-014` | Ruta 3: Desarrollo Backend (APIs REST, Auth, Servidores) | Fase 1 |
| `REQ-015` | Ruta 4: Estructuras de Datos y Algoritmos | Fase 1 |
| `REQ-016` | Ruta 5: Git, Control de Versiones y Flujo Profesional | Fase 1 |
| `REQ-017` | Ruta 6: Bases de Datos (SQL y NoSQL) | Fase 1 |
| `REQ-018` | Ruta 7: Testing, Buenas Prácticas y Arquitectura Limpia (SOLID, TDD/SDD) | Fase 1 |
| `REQ-019` | Navegación libre: ningún módulo bloquea el acceso (prerrequisitos informativos, no restrictivos) | Fase 1 |
| `REQ-020` | Test de nivelación inicial que recomienda la ruta y módulo óptimo | Fase 1 |

### Bloque 3: Lecciones, Ejercicios y Práctica de Código
| ID | Requisito | Fase |
|---|---|---|
| `REQ-021` | Lecciones en Markdown/MDX enriquecido con resaltado de sintaxis y callouts | Fase 1 |
| `REQ-022` | Soporte de videos embebidos seguros (YouTube/Vimeo/MP4) en lecciones | Fase 1 |
| `REQ-023` | Editor de código integrado en navegador (CodeMirror 6 / Monaco) | Fase 1 |
| `REQ-024` | Ejecución de JavaScript/TypeScript directa en sandbox del navegador | Fase 1 |
| `REQ-025` | Ejecución de Python en navegador mediante Pyodide (WebAssembly) | Fase 1 |
| `REQ-026` | Arquitectura extensible de runners para Java, C#, Go y C++ (interfaz de ejecutor remoto + simulador/runner Dockerizado) | Fase 1 (contrato) / Fase 2 (contenedores) |
| `REQ-027` | Pruebas unitarias automáticas por ejercicio con reporte caso por caso (pasó/falló, esperado vs obtenido) | Fase 1 |
| `REQ-028` | Cuestionarios interactivos (opción múltiple, verdadero/falso, completar código) | Fase 1 |
| `REQ-029` | Mini-proyectos prácticos guiados paso a paso con checklist verificable al final de cada módulo | Fase 1 |
| `REQ-030` | Sistema de pistas progresivas (nivel 1, 2, 3) y botón de revelar solución con confirmación | Fase 1 |

### Bloque 4: Inteligencia Artificial y Tutoría
| ID | Requisito | Fase |
|---|---|---|
| `REQ-031` | Tutor IA contextual conectado a la lección y código actual del estudiante | Fase 1 |
| `REQ-032` | Revisión pedagógica de código: entrega pistas socráticas sin regalar la solución completa salvo petición explícita | Fase 1 |
| `REQ-033` | Explicador automático de errores al fallar ejecución o tests del ejercicio | Fase 1 |
| `REQ-034` | Generador de ejercicios de refuerzo personalizados según temas con mayor tasa de error | Fase 1 |
| `REQ-035` | Integración oficial con Gemini API (`@google/genai`, modelo por defecto `gemini-4-hydrogen`) en `apps/api` | Fase 1 |
| `REQ-036` | Degradación elegante sin API key: la app funciona al 100% y el tutor ofrece pistas estáticas/diagnóstico local con aviso claro | Fase 1 |
| `REQ-037` | Historial persistente de conversaciones con el tutor IA por lección y usuario | Fase 1 |
| `REQ-038` | Control y visualización de cuota diaria de solicitudes/tokens IA por usuario | Fase 1 |
| `REQ-039` | Modo "Entrevista Técnica Simulada" asistida por IA con evaluación por rúbrica | Fase 1 (texto) / Fase 2 (voz) |
| `REQ-040` | Generación automática de flashcards y resumen de la lección con IA (con fallback local basado en conceptos clave) | Fase 1 |

### Bloque 5: Gamificación, Progreso y Certificación
| ID | Requisito | Fase |
|---|---|---|
| `REQ-041` | Puntos de experiencia (XP) otorgados por lecciones, quizzes, ejercicios, proyectos y flashcards | Fase 1 |
| `REQ-042` | Niveles y rangos de desarrollador calculados determinísticamente por XP (Aprendiz -> Junior -> Mid -> Senior -> Staff -> Architect) | Fase 1 |
| `REQ-043` | Sistema de rachas diarias (streaks) basado en fecha local del usuario | Fase 1 |
| `REQ-044` | Catálogo de logros/insignias (badges) desbloqueables por hitos reales | Fase 1 |
| `REQ-045` | Tabla de clasificación (leaderboard) semanal y global | Fase 1 |
| `REQ-046` | Dashboard personal con progreso global, tiempo estudiado, mapa de dominio por ruta y actividad reciente | Fase 1 |
| `REQ-047` | Repaso espaciado con algoritmo SM-2 sobre flashcards de cada lección | Fase 1 |
| `REQ-048` | Metas diarias configurables (15, 30, 45 o 60 min/día) con barra de progreso diaria | Fase 1 |
| `REQ-049` | Generación de certificados descargables (PDF/PNG con código verificable) al completar una ruta | Fase 1 |
| `REQ-050` | Notas personales en Markdown y marcadores (bookmarks) por lección | Fase 1 |

### Bloque 6: Diseño Visual, UX/UI y Accesibilidad
| ID | Requisito | Fase |
|---|---|---|
| `REQ-051` | Modo oscuro (`dark`) como tema predeterminado | Fase 1 |
| `REQ-052` | Selector persistente entre modo claro (`light`) y modo oscuro (`dark`) | Fase 1 |
| `REQ-053` | Diseño totalmente responsivo (móvil >= 360px, tablet, escritorio) | Fase 1 |
| `REQ-054` | Vista dividida redimensionable en escritorio (teoría izquierda / editor + consola derecha) | Fase 1 |
| `REQ-055` | Atajos de teclado: `Ctrl+Enter` ejecutar código, `Ctrl+Shift+Enter` correr tests, `Alt+←/→` cambiar lección | Fase 1 |
| `REQ-056` | Paleta de comandos global (`Ctrl+K`) para buscar rutas, lecciones, temas y acciones | Fase 1 |
| `REQ-057` | Accesibilidad WCAG AA: contraste >= 4.5:1, foco visible por teclado, etiquetas ARIA y roles semánticos | Fase 1 |
| `REQ-058` | Animaciones sutiles con respeto a `prefers-reduced-motion` al desbloquear logros o completar retos | Fase 1 |
| `REQ-059` | Control de tamaño de fuente independiente para lectura y editor de código | Fase 1 |
| `REQ-060` | Flujo de bienvenida (onboarding) en el primer acceso con enlace opcional al test de nivelación y meta diaria | Fase 1 |

### Bloque 7: Usuarios, Autenticación y Comunidad
| ID | Requisito | Fase |
|---|---|---|
| `REQ-061` | Modo invitado sin registro con persistencia local (`localStorage`/IndexedDB) y migración al crear cuenta | Fase 1 |
| `REQ-062` | Registro e inicio de sesión con correo y contraseña | Fase 1 |
| `REQ-063` | Inicio de sesión OAuth (Google y GitHub) configurable vía variables de entorno | Fase 1 |
| `REQ-064` | Perfil público compartible (`/u/:username`) con nivel, insignias, rutas completadas y proyectos | Fase 1 |
| `REQ-065` | Sección de comentarios/foro de dudas por lección con respuestas anidadas | Fase 1 |
| `REQ-066` | Galería comunitaria de soluciones compartidas por ejercicio (visible tras completar o confirmar) | Fase 1 |
| `REQ-067` | Centro de notificaciones in-app (logros, respuestas, recordatorios de racha) | Fase 1 |
| `REQ-068` | Servicio de notificaciones por correo (interfaz desacoplada con proveedor SMTP/Resend y preview local en dev) | Fase 1 (servicio/dev) / Fase 2 (producción) |
| `REQ-069` | Control de acceso basado en roles: `STUDENT`, `INSTRUCTOR`, `ADMIN` | Fase 1 |
| `REQ-070` | Exportación e importación completa del progreso personal en formato JSON validado con Zod | Fase 1 |

### Bloque 8: Arquitectura Técnica y Stack
| ID | Requisito | Fase |
|---|---|---|
| `REQ-071` | TypeScript estricto (`strict: true`) en todo el monorepo | Fase 1 |
| `REQ-072` | Next.js (App Router) como aplicación web principal (`apps/web`) | Fase 1 |
| `REQ-073` | SPA Vite + React dedicada (`apps/sandbox`) como runtime aislado del playground de ejecución de código | Fase 1 |
| `REQ-074` | Tailwind CSS para diseño y tokens visuales | Fase 1 |
| `REQ-075` | Backend API REST dedicado separado (`apps/api`, Fastify + TypeScript) | Fase 1 |
| `REQ-076` | Estructura monorepo (`apps/*` + `packages/*` + `content/*` + `specs/*`) | Fase 1 |
| `REQ-077` | Contenido de cursos y lecciones en archivos Markdown/MDX versionados en `content/courses` | Fase 1 |
| `REQ-078` | Documentación interactiva OpenAPI 3.1 / Swagger UI expuesta en `/api/docs` | Fase 1 |
| `REQ-079` | Componentes UI accesibles basados en Radix UI (patrón shadcn/ui) | Fase 1 |
| `REQ-080` | Arquitectura i18n (`es`, `en`) tipada desde el día 1 | Fase 1 |

### Bloque 9: Datos, Persistencia y Seguridad
| ID | Requisito | Fase |
|---|---|---|
| `REQ-081` | Persistencia local (`localStorage` + IndexedDB) para modo invitado, offline y caché instantánea | Fase 1 |
| `REQ-082` | Base de datos relacional con Prisma (SQLite cero-configuración en dev local, PostgreSQL en Docker/producción) | Fase 1 |
| `REQ-083` | `Dockerfile` y `docker-compose.yml` para levantar web + api + sandbox + PostgreSQL | Fase 1 |
| `REQ-084` | Ejecución de código del estudiante aislada en sandbox seguro (Web Worker + iframe sandbox sin acceso a cookies/DOM padre + timeout contra bucles infinitos) | Fase 1 |
| `REQ-085` | Validación estricta con Zod compartida entre cliente y servidor (`packages/shared`) | Fase 1 |
| `REQ-086` | Rate limiting en endpoints públicos/IA y gestión estricta de secretos solo por variables de entorno | Fase 1 |
| `REQ-087` | Contraseñas hasheadas con Argon2/scrypt y sesiones JWT/opacas en cookies `HttpOnly`, `SameSite=Lax`, `Secure` | Fase 1 |
| `REQ-088` | Registro de analíticas de aprendizaje (tiempo invertido, intentos por ejercicio, tasa de acierto) | Fase 1 |
| `REQ-089` | Seed data completo: Ruta 1 ("Fundamentos de Programación") 100% jugable (teoría, quizzes, ejercicios con tests, mini-proyecto, flashcards) + estructura y primeras lecciones de las otras 6 rutas | Fase 1 |
| `REQ-090` | Modelo de datos y contratos OpenAPI cerrados en `specs/DATA_MODEL.md` antes de codificar | Fase 1 |

### Bloque 10: Metodología SDD, Calidad, Pruebas y Despliegue
| ID | Requisito | Fase |
|---|---|---|
| `REQ-091` | Carpeta `/specs` en el repo con `SPEC.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `TASKS.md` | Fase 1 |
| `REQ-092` | Criterios de aceptación en formato Gherkin (`Dado / Cuando / Entonces`) | Fase 1 |
| `REQ-093` | Pruebas unitarias automatizadas con Vitest | Fase 1 |
| `REQ-094` | Pruebas E2E automatizadas con Playwright | Fase 1 |
| `REQ-095` | Linter y formateador automático (ESLint + Prettier) | Fase 1 |
| `REQ-096` | Pipeline CI en `.github/workflows/ci.yml` (lint, typecheck, unit tests, build) | Fase 1 |
| `REQ-097` | Configuración lista para despliegue en Vercel / Netlify / Cloudflare + Docker | Fase 1 |
| `REQ-098` | `README.md` completo con arquitectura, guía de inicio rápido y flujo SDD | Fase 1 |
| `REQ-099` | Enfoque MVP sólido primero (Fase 1) + roadmap incremental para Fases 2–3 | Fase 1 |
| `REQ-100` | Proyecto creado dentro de `C:\Users\ACER\.gemini\antigravity\scratch\devforge-academy` tras aprobación del SDD | Fase 1 |

---

## 3. Criterios de Aceptación en Formato Gherkin (`REQ-092`)

### Escenario A — Onboarding, Modo Invitado y Test de Nivelación (`REQ-020`, `REQ-060`, `REQ-061`)
```gherkin
Característica: Inicio sin fricción y diagnóstico de nivel
  Escenario: Primer ingreso en modo invitado
    Dado que un visitante abre DevForge Academy por primera vez sin cuenta
    Cuando accede a la página principal
    Entonces el sistema muestra el asistente de onboarding en español y tema oscuro
    Y permite seleccionar una meta diaria (15, 30, 45 o 60 min)
    Y permite iniciar el test de nivelación o saltar directo al catálogo sin registrarse
    Y persiste sus preferencias en almacenamiento local

  Escenario: Recomendación basada en el test de nivelación
    Dado que el usuario completa las 10 preguntas del test de nivelación
    Cuando envía sus respuestas
    Entonces el sistema calcula su nivel (Principiante, Intermedio o Avanzado)
    Y recomienda la ruta y módulo inicial adecuados
    Y mantiene todas las demás rutas desbloqueadas para acceso libre
```

### Escenario B — Lección Interactiva, Sandbox Seguro y Tests Automáticos (`REQ-023`, `REQ-024`, `REQ-025`, `REQ-027`, `REQ-054`, `REQ-084`)
```gherkin
Característica: Práctica de código en vista dividida con evaluación automática
  Escenario: Ejecución exitosa de un ejercicio en JavaScript
    Dado que el estudiante abre una lección práctica en pantalla de escritorio
    Cuando visualiza la lección
    Entonces la teoría se muestra a la izquierda y el editor con consola a la derecha
    Cuando escribe una solución válida y presiona Ctrl+Enter o "Ejecutar pruebas"
    Entonces el código corre dentro de un sandbox aislado con timeout máximo de 3 segundos
    Y cada prueba unitaria muestra estado "Aprobada" con valor esperado y obtenido
    Y el estudiante recibe el XP correspondiente y se actualiza su progreso y racha diaria

  Escenario: Protección contra bucles infinitos en el sandbox
    Dado que el estudiante escribe "while (true) {}" en el editor
    Cuando ejecuta el código
    Entonces el sandbox termina el worker automáticamente al superar el tiempo límite
    Y muestra un error legible sin congelar la pestaña del navegador

  Escenario: Ejecución de Python en el navegador
    Dado que el estudiante abre un ejercicio configurado en lenguaje Python
    Cuando ejecuta su código
    Entonces el runtime Pyodide evalúa el script en aislamiento y ejecuta sus aserciones
```

### Escenario C — Tutor IA Gemini y Degradación Elegante (`REQ-031` – `REQ-036`)
```gherkin
Característica: Asistencia pedagógica con Gemini API
  Escenario: Tutoría socrática con API key configurada
    Dado que el servidor tiene configurada la variable GEMINI_API_KEY
    Y el estudiante falla un ejercicio y solicita ayuda al tutor IA
    Cuando envía su consulta con el contexto del error y su código
    Entonces el backend invoca a Gemini respetando el rate limit y la cuota diaria
    Y responde con una explicación del error y una pista guiada sin entregar la solución final completa
    Y guarda el mensaje en el historial de la lección

  Escenario: Degradación elegante sin API key
    Dado que el servidor no tiene GEMINI_API_KEY configurada
    Cuando el estudiante abre el panel del tutor IA o solicita explicar un error
    Entonces la aplicación no falla ni bloquea el aprendizaje
    Y muestra pistas progresivas locales, diagnóstico estructurado del error y un aviso no intrusivo de modo offline/sin IA
```

### Escenario D — Gamificación, Repaso Espaciado y Certificados (`REQ-041` – `REQ-050`)
```gherkin
Característica: Progreso, flashcards SM-2 y certificación
  Escenario: Repaso espaciado con algoritmo SM-2
    Dado que el estudiante tiene flashcards pendientes de repaso
    Cuando califica una tarjeta del 0 al 5 según su dificultad de recuerdo
    Entonces el motor SM-2 recalcula el intervalo, repeticiones y factor de facilidad
    Y programa la próxima fecha de revisión y suma XP

  Escenario: Descarga de certificado al completar una ruta
    Dado que el estudiante completa el 100% de las lecciones obligatorias de una ruta
    Cuando solicita su certificado en el dashboard
    Entonces el sistema genera un certificado descargable con nombre, ruta, fecha e ID de verificación único
```

### Escenario E — Autenticación, Roles, Exportación y Comunidad (`REQ-062`, `REQ-065`, `REQ-069`, `REQ-070`, `REQ-087`)
```gherkin
Característica: Cuentas seguras, portabilidad de datos y comunidad
  Escenario: Registro con migración de progreso de invitado
    Dado que un invitado acumuló XP y lecciones completadas localmente
    Cuando se registra con correo y contraseña válidos
    Entonces el servidor hashea la contraseña y emite una sesión en cookie HttpOnly
    Y ofrece sincronizar su progreso local a su nueva cuenta sin pérdida de datos

  Escenario: Exportar e importar progreso en JSON
    Dado que el usuario descarga su respaldo JSON desde su perfil
    Cuando importa ese archivo en otro navegador o sesión
    Entonces el sistema valida el esquema con Zod antes de aplicarlo
    Y restaura lecciones completadas, XP, notas, marcadores y flashcards

  Escenario: Protección de panel de administración por rol
    Dado que un usuario autenticado con rol STUDENT intenta acceder a /admin o POST /api/admin/courses
    Cuando realiza la petición
    Entonces el sistema responde con HTTP 403 Forbidden
```

### Escenario F — Accesibilidad, Búsqueda Global e i18n (`REQ-005`, `REQ-052`, `REQ-056`, `REQ-057`)
```gherkin
Característica: Usabilidad y accesibilidad
  Escenario: Búsqueda instantánea con Ctrl+K
    Dado que el usuario se encuentra en cualquier vista de la aplicación
    Cuando presiona Ctrl+K y escribe "funciones"
    Entonces se abre la paleta de comandos accesible por teclado
    Y muestra resultados filtrados de lecciones, rutas y acciones en menos de 150ms

  Escenario: Cambio de idioma y tema
    Dado que el usuario cambia el idioma de Español a Inglés y el tema de Oscuro a Claro
    Cuando navega entre vistas o recarga la página
    Entonces ambas preferencias persisten y los textos e indicadores visuales se actualizan correctamente
```

---

## 4. Requisitos No Funcionales (NFR)

- **Rendimiento:** LCP < 2.5s en escritorio local; respuesta de búsqueda `Ctrl+K` < 150ms; timeout estricto de sandbox = 3000ms.
- **Seguridad:** Cero ejecución de código del estudiante en el hilo principal ni con acceso a `window.parent` / `document.cookie`; validación Zod en 100% de payloads; headers de seguridad (Helmet/CSP); secretos exclusivamente vía `.env` (nunca en repositorio).
- **Accesibilidad:** Contraste WCAG AA, navegación completa por `Tab`/`Esc`/flechas, soporte de `prefers-reduced-motion`.
- **Mantenibilidad SDD:** Cada PR/tarea debe referenciar un ID `REQ-XXX` y tener pruebas automatizadas asociadas.

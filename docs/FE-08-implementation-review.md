# CIDRIX — FE-08: Implementation review

Fecha: 25 de noviembre de 2026, America/Lima.

## 1. Resumen ejecutivo

Estado: **READY WITH MINOR ISSUES**, para revisión del Tech Lead y QA manual, no para merge automático.

Se corrigieron ocho grupos de hallazgos reproducibles: navegación móvil, foco/aislamiento de diálogos, teclado de pestañas, ancho mínimo global, textos extremos, mutaciones simultáneas/cierre prematuro, estado obsoleto del detalle y contraste del texto secundario.

Se conservaron arquitectura Feature-First, rutas, permisos, transiciones, contratos HTTP, sesión, branding y agrupación UTC del Dashboard. No se añadieron módulos, endpoints ni dependencias.

Resultado final: **324/324 tests en 35 archivos**, frente a 307/307 en 32 archivos del baseline. Lint, typecheck, build y revisión de whitespace aprobados. Hubo 66 comprobaciones responsive registradas sin overflow global. Sin P0/P1 abiertos detectados en los escenarios ejecutados.

Límites pendientes: zoom real al 200 %, descarga hasta un archivo guardado por el navegador, lectores de pantalla, otros navegadores y aislamiento real entre dos organizaciones. No se presentan como PASS ni como defectos de producto confirmados.

## 2. Git y entorno

- Repositorio principal: `C:/Users/Sewas/proyecto`.
- Rama: `codex/fe-08-polish`, creada desde `main` actualizado.
- SHA base, HEAD y main al cierre: `c07c2d520e43da378275f6a55fe7295e2c81caed`.
- Preparación: inspección de ruta, rama, status, worktrees y último commit; árbol inicial limpio; `git fetch origin`, actualización ff-only de main sin cambios pendientes; creación de la rama solicitada.
- `origin/main` verificado durante la preparación y su referencia local conserva el mismo SHA al cierre.
- Worktree `C:/Users/Sewas/proyecto-fe06`: no utilizado ni modificado por esta tarea. No se reutilizó FE-07.
- Node: `v24.18.0`; Vite observado: `8.1.3`; Vitest: `5.0.0`.
- API real existente: `http://localhost:3000/api/v1`; frontend existente: `http://localhost:5173`; PostgreSQL existente en 5432. No se reiniciaron.
- QA aislado: Vite temporal 5174 y API de fixtures en memoria 3002, sin conexión a PostgreSQL. `VITE_API_URL` se pasó solo al proceso temporal, sin editar `.env`.
- Ambos servidores temporales quedaron detenidos. Se verificó que los servicios originales 3000/5173/5432 seguían escuchando.

## 3. Baseline

Antes de editar código se inspeccionaron los módulos indicados y los informes FE-02, FE-03, FE-04, FE-05/FE-06 QA round 2, corrección BUG-R2-01 y FE-07. Se contrastaron las deudas históricas con el código actual, sin reabrirlas automáticamente.

Desde `C:/Users/Sewas/proyecto/cidrix-web`:

| Comando | Resultado inicial |
|---|---|
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS: 307 tests, 32 archivos; 23,88 s |
| `npm run build` | PASS: 151 módulos; JS 337,57 kB / gzip 100,68 kB; CSS 27,86 kB / gzip 5,99 kB |

No se eliminaron ni simplificaron pruebas existentes para obtener verde.

## 4. Matriz de hallazgos

Cada defecto se registró/reprodujo antes de su correspondiente corrección. P0: ninguno confirmado. La severidad de la tabla es la original; los ocho grupos quedan cerrados en los escenarios probados.

| ID | Ruta/componente | Reproducción y evidencia previa | Severidad | Corrección mínima | Regresión/evidencia final |
|---|---|---|---|---|---|
| F08-01 | AppLayout | A 320 px, menú x=16…304; Configuración x=315…429, fuera del área visible sin indicación suficiente | P2 | Wrap de enlaces en móvil; misma lista autorizada y NavLink | Seis tamaños; Configuración visible. A 320 px queda x=16…130; roles y aria-current conservados |
| F08-02 | TicketDialog / CreateTicketDialog | Abrir Editar dejaba foco detrás; Tab desde Guardar salía a BODY; Escape no devolvía foco. Pruebas nuevas fallaban antes del cambio | P1 | Hook compartido de foco, trap, fondo inert, bloqueo/restauración de scroll y retorno seguro | Cinco tests de TicketDialog; regresión de Create; navegador Tab/Shift+Tab/Escape; foco dentro de los tres diálogos en seis tamaños |
| F08-03 | Pestañas del detalle | ArrowRight no cambiaba Actividad; ambas pestañas estaban en secuencia de Tab; sin relaciones con panel | P2 | Roving tabindex, flechas/Home/End y IDs/labels del panel compartido | Test de teclado/ARIA y navegación real a Archivos por flecha |
| F08-04 | globals.css | Viewport 320: clientWidth=305 con scrollbar, min-width de 20rem forzaba scrollWidth=320 | P2 | Retirar los dos min-width globales; sin overflow-x-hidden global | En vistas cargadas a 320: 305/305; diálogos con body bloqueado: 320/320 |
| F08-05 | Filtros, lista móvil, carga por técnico, timeline y adjuntos | Selects con opciones largas llegaban a unos 1692 px; nombre del técnico de unos 1806 px se recortaba; metadata de adjunto scrollWidth=1291 dentro de 238; timeline elevaba documento a 2701 px | P2 | min-w-0/w-full y wrapping focalizado; conservar scroll local de tablas | 54 casos con contenido extremo sin overflow global; nombre móvil y título sin recorte; adjuntos y actividad caben en el documento |
| F08-06 | TicketActions y cierre de Create | PATCH mock demorado 3–5 s: Cancelar/Cerrar permitían desmontar la edición antes de un 500, perdiendo borrador. Doble submit programático invocaba dos mutaciones; otro estado seguía habilitado | P2 | Lock síncrono compartido de acciones, disabled durante envío y cierre protegido; Create reutiliza su ref existente para impedir cierre prematuro | Tests de edición/asignación pendientes y estados; navegador conserva borrador ante 500, bloquea Escape/cierre y reintenta con éxito |
| F08-07 | Estado del detalle | Tests reproducían respuesta tardía de A reemplazando B y reutilización de página 2 de actividad al entrar a B | P2 | Montaje por ticket + organización/usuario/rol; guardas de AbortSignal en GET secundarios/principal | Tests de cambio de ruta, reinicio de página y respuestas tardías al cambiar cuenta u organización sin cambiar URL |
| F08-08 | Token foreground-muted | #667085 sobre #f0f2f5 daba 4,4357:1 en texto pequeño de tablas/badges; test nuevo falló | P2 | Único token gris a #636d82, sin cambiar colores de marca | Tres tests de contraste; ahora 4,6344:1 sobre surface-muted, 4,8912 sobre background y 5,1976 sobre surface |

Hipótesis revisadas que no requirieron reescritura:

| Área | Decisión |
|---|---|
| CategoryBreakdown / BUG-R2-01 | PASS / sin cambio: 36 categorías extensas no ensanchan documento en seis tamaños |
| Dashboard parcial, 7d/30d/90d y UTC | PASS / sin cambio funcional; reintento de Overview conserva Trends |
| Notificaciones: count, filtros, paginación, lectura y respuestas tardías | PASS / sin cambio de producción; suites previas y navegador |
| Settings: datalist IANA, draft, cancelación y roles | PASS / sin cambio de producción; validación, guardado y solo lectura comprobados |
| Footer Login | PASS / sin cambio: Copyright © CIDRIX 2026 |
| Recuperación de contraseña y textos legales | Pendiente de producto ya conocido; no se inventaron enlaces, rutas ni contratos |
| Auth, cliente HTTP y transiciones | Sin sustitución ni ampliación; regresión existente conservada |

## 5. Detalle técnico por cambio

Las rutas de esta sección son relativas a `C:/Users/Sewas/proyecto`.

- `cidrix-web/src/app/layouts/AppLayout.tsx`: `flex-wrap` sustituye el carril móvil horizontal. Se mantienen orden, nombres, permisos, badge y estado activo. Efecto esperado: más altura de navegación en anchos pequeños, sin nuevo menú.
- `cidrix-web/src/features/tickets/hooks/useTicketDialogFocus.ts`: enfoca dentro, contiene foco/Tab, hace inert solo a hermanos de la rama del diálogo, conserva atributos/overflow anteriores y restaura el disparador conectado/habilitado o main. Retira listeners al desmontar. No requiere portal ni dependencia.
- `TicketDialog.tsx` y `CreateTicketDialog.tsx`: consumen el hook, mantienen nombres accesibles y Escape seguro. Create conserva foco inicial en Título, bloqueo de doble submit y validaciones previas. Se elimina el trap duplicado y la restauración por microtask. Los contenedores conservan scroll vertical en alturas reducidas.
- `TicketActions.tsx`: lock por ref para edición, asignación y estado; congela controles incompatibles y evita Cancelar/Cerrar/Escape mientras está pendiente. En error ordinario conserva formulario; la conducta previa de 409 sigue cerrando el diálogo y ofreciendo recargar. No cambian payload, version ni transiciones autorizadas.
- `TicketDetailPage.tsx`: estado local reiniciado por identidad de sesión/ticket, sin tenant enviado al servidor. Guardas contra respuestas abortadas. Pestañas con selección/foco de teclado y panel etiquetado. Cambiar ticket/sesión descarta correctamente el estado anterior; una actualización del mismo ticket conserva la identidad del componente.
- `TicketFiltersPanel.tsx`, `TicketsList.tsx`, `TicketTimeline.tsx`, `AttachmentsPanel.tsx` y `WorkloadPanel.tsx`: solo restricciones de tamaño/wrapping donde se reprodujo recorte; contadores móviles no se comprimen. No se altera contenido, visibilidad ni llamadas.
- `globals.css`: elimina el ancho mínimo forzado de html/body. No esconde el overflow.
- `tokens.css`: oscurece ligeramente solo texto secundario; los componentes existentes heredan la mejora. Los tests numéricos cubren superficies opacas, no todos los estados/transparencias posibles.

Riesgos localizados para revisión: el hook está diseñado para un único diálogo activo del flujo actual; futuros modales anidados requieren una política de stack. Validar inert con los navegadores y tecnologías asistivas soportados por el producto.

## 6. Responsive

Navegador in-app basado en Chromium; fixtures sintéticos. Se esperó a que los recursos estuvieran cargados antes de la matriz final. Se midió `document.documentElement.scrollWidth` frente a `clientWidth`, no solo el ancho nominal del viewport.

| Viewport | Dashboard / Tickets / Actividad / Archivos / Notificaciones cargados | Settings | Crear / Editar / Asignar | Login y 404 | Overflow global |
|---|---|---|---|---|---|
| 320×568 | 305/305 | 305/305 | 320/320, foco dentro | 320/320 | No |
| 360×800 | 345/345 | 345/345 | 360/360, foco dentro | 360/360 | No |
| 390×844 | 375/375 | 375/375 | 390/390, foco dentro | 390/390 | No |
| 768×1024 | 753/753 | 768/768 | 768/768, foco dentro | 768/768 | No |
| 1024×768 | 1009/1009 | 1024/1024 | 1024/1024, foco dentro | 1024/1024 | No |
| 1440×900 | 1425/1425 | 1440/1440 | 1440/1440, foco dentro | 1440/1440 | No |

Las parejas son clientWidth/scrollWidth. Diferencias de 15 px frente al viewport corresponden a scrollbar vertical, no a overflow. Total: 54 casos de aplicación/diálogos + 12 públicos = **66**. Las tablas anchas conservan scroll horizontal local permitido.

Extremos: títulos y nombres con cadenas sin espacios de 180 caracteres añadidos, descripciones/historial de 320, emails extensos, adjunto con 220 caracteres añadidos, 36 categorías y badge 99+ sobre 124 notificaciones. No se introdujeron estos valores en PostgreSQL.

Zoom real 200 %: **NO EJECUTADO**. La capacidad disponible controla viewport, no zoom del navegador. Reflow a 320 px no se presenta como equivalente a zoom.

Evidencia temporal fuera del repositorio, en `C:/Users/Sewas/AppData/Local/Temp/cidrix-fe08-qa/`:

- `responsive.json`: mediciones de los 66 casos.
- `FE-08-mobile-390.jpg`: navegación completa y badge, con fixture ADMIN.
- `FE-08-dialog-320.jpg`: creación con foco visible y scroll interno.
- `FE-08-desktop-1440.jpg`: sidebar, métricas y gráfica.
- `qa-results.json`: resumen UI real y escenario de expiración.

Las capturas se recogieron antes del último ajuste exclusivo del gris secundario; documentan geometría/flujo, no una comparación pixel-perfect del color definitivo. La versión final del token está validada por los tests numéricos y build. No se añadieron imágenes al repositorio.

## 7. Accesibilidad

Probado: foco inicial, Tab/Shift+Tab en ambos bordes, Escape, retorno al disparador, fallback a main, fondo inert, restauración al desmontar, StrictMode y diálogo sin controles habilitados. En navegador se verificaron edición, creación y asignación, incluidos errores y altura 568 px.

Las pestañas permiten flechas con wrap, Home/End y una sola parada de Tab; el panel mantiene nombre y relación ARIA válidos. NavLink conserva aria-current, controles mantienen labels y los mensajes existentes conservan alert/aria-live.

Dashboard conserva leyenda con nombres/cifras y lista accesible de datos diarios; no depende solo del color. Settings sigue usando input+datalist, no un selector cerrado. Se mantuvo el CSS de prefers-reduced-motion sin introducir animaciones nuevas.

Contraste calculado de texto secundario opaco sobre las tres superficies: mínimo final 4,63:1. No se auditó exhaustivamente cada combinación con opacidad, hover, disabled o contenido gráfico.

No se ejecutaron NVDA/JAWS/VoiceOver, emulación de reduced-motion ni auditoría WCAG integral. **Este informe no certifica WCAG 2.2 AA.**

## 8. Roles y seguridad

Separación de evidencias:

| Área | ADMIN | TECHNICIAN | USER | Instrumento |
|---|---|---|---|---|
| Login/logout | PASS | PASS | PASS | Navegador con API real; sesiones cerradas |
| Navegación | Cuatro destinos | Cuatro destinos | Sin Dashboard | Navegador real y fixtures |
| Dashboard | Visible | Visible | Redirige a Tickets | UI real; mock USER registró 0 requests de métricas en su escenario |
| Listado y crear | Controles completos | Sin asignación administrativa | Solo campos públicos | UI real sin submit; alta USER exitosa en memoria |
| Detalle/actividad/archivos | Edición y asignación según estado | Técnico asignado, sin botón de asignación | Sin interno ni edición administrativa | UI real/fixtures y tests de permisos existentes |
| Notificaciones | Lista propia | Lista propia | Lista propia | GET real; lecturas/mutaciones solo en memoria |
| Settings | Editor | Solo lectura | Solo lectura | GET/UI real; PATCH/validación solo en memoria y unitarios |

Comprobación HTTP directa contra API local, usando sesiones separadas y sin imprimir tokens:

| GET | ADMIN | TECHNICIAN | USER |
|---|---|---|---|
| settings | 200 | 200 | 200 |
| tickets?page=1&limit=1 | 200 | 200 | 200 |
| notifications/unread-count | 200 | 200 | 200 |
| dashboard/overview | 200 | 200 | 403 |
| users?page=1&limit=1 | 200 | 403 | 403 |

La UI no reemplaza la autorización: los 403 anteriores provienen del backend real. No se enviaron IDs arbitrarios de organización/usuario en nuevas requests. Access token en memoria, cookie httpOnly, refresh single-flight y cliente existente permanecen intactos y cubiertos por suites previas.

Multi-tenant: nuevos tests del detalle simulan cambio de cuenta y organización con respuesta anterior pendiente; suites previas cubren limpieza de Settings/Notifications. Esto valida aislamiento de estado frontend, **no demuestra aislamiento PostgreSQL entre dos tenants reales**. No se crearon organizaciones de prueba ni se intentó ampliar permisos.

## 9. Regresión por fase FE-01…FE-07

| Fase | Resultado concreto | Límite |
|---|---|---|
| FE-01 | Layout, rutas públicas/privadas/404 y seis resoluciones; tokens y build aprobados | No cross-browser completo |
| FE-02 | Login/logout real de los tres roles; expiración mock con un refresh; suites de refresh/401/403/races sin modificar | No se provocó expiración destructiva de sesiones reales ajenas |
| FE-03 | Listado real, apertura de creación por rol; éxito/error 400 en memoria; filtros/paginación en suites; wrapping extremo | Sin POST de ticket real |
| FE-04 | Detalle real, ambas pestañas, foco, edición/409/500, comentario y upload mock, 413; suites de terminales, no asignado y delete | Descarga guardada y mutaciones persistentes reales no completadas |
| FE-05 | Dashboard real ADMIN/TECHNICIAN; USER excluido; 7d/30d/90d, parcial 500 y categorías extensas en fixtures | UTC sin cambios; no nuevos reportes |
| FE-06 | GET real; individual/todas, filtros, página 2, empty, badge, error de red y retry en memoria; suites de races/tenant | Sin marcar notificaciones reales como leídas |
| FE-07 | GET real y permisos por rol; IANA inválida, Cancelar, guardado canónico en memoria; suites de cambio de cuenta/tenant | Sin PATCH real de timezone |

## 10. Resultados automatizados

Comandos finales desde `C:/Users/Sewas/proyecto/cidrix-web`:

| Comando exacto | Resultado final |
|---|---|
| `npm run lint` | PASS, exit 0 |
| `npm run typecheck` | PASS, exit 0 |
| `npm test` | PASS, exit 0; **324 tests, 35 archivos; 23,45 s** |
| `npm run build` | PASS, exit 0; Vite 8.1.3, 152 módulos; bundling 323 ms |

Build: `dist/index.html` 0,51 kB / gzip 0,33; CSS 27,82 kB / gzip 5,98; JS 340,49 kB / gzip 101,46. No errores de compilación. Los artefactos dist no forman parte del diff.

Pruebas añadidas: TicketDialog 5; TicketActions 3; CreateTicketDialog 1; TicketDetailPage 5; tokens 3 = **17 nuevas**. Se conservan las 307 anteriores. No se usaron snapshots masivos ni infraestructura E2E nueva.

Se observaron pruebas rojas antes de las correcciones de foco/acciones/pestañas, races/paginación y contraste. Errores TypeScript intermedios en nuevos tests y HTMLCollection se corrigieron; no se ocultan como resultados finales aprobados.

Desde `C:/Users/Sewas/proyecto`: `git diff --check`, `git status --short`, `git diff --stat`; archivos nuevos leídos e inspeccionados aparte, sin staging. Se comprobó whitespace también en los archivos nuevos.

Prisma validate, migraciones y tests backend: no corresponden a esta entrega exclusivamente frontend; no se ejecutaron.

## 11. QA de navegador y API

Se utilizó la skill computer-use para reproducir y medir el comportamiento UI, con controles semánticos y lectura DOM, sin inyectar estado interno de React ni modificar estilos desde la consola. Las correcciones responden a esas reproducciones y a tests controlados.

API real: los tres roles recorrieron vistas autorizadas, abrieron creación sin enviarla, consultaron detalle/archivos/Settings/Notificaciones y cerraron sesión. ADMIN abrió edición sin guardar. El timezone real se observó en **America/Lima antes y después**, sin PATCH.

API de fixtures temporal: contenido extremo, alta USER, comentario público, edición 500 + retry, conflicto 409 + recarga, upload 413 + retry, notificaciones leídas individual/todas, filtros/página 2, Settings inválido/Cancelar/guardar, Dashboard parcial 500, tendencias y red caída del listado de notificaciones con count sano.

Errores ejecutados en navegador con mocks: 400, 401, 403, 404, 409, 413, 500 y red. La expiración produjo el aviso “Tu sesión expiró. Inicia sesión nuevamente.”; en la ventana observada hubo un GET fallido de notificaciones y **un solo POST auth/refresh**, sin loop.

La descarga solicitó el blob y generó evento de download, pero el navegador automatizado canceló el guardado. Por tanto, **NO PASS para archivo descargado en disco**; el flujo Blob/anchor autenticado sigue cubierto por el test de detalle existente. Repetir manualmente con API real y archivo de QA propio.

Al consultar los logs de las dos pestañas al cierre se recuperaron 0 entradas error/warn; no se observaron excepciones JS/React del proyecto. Es una observación del registro disponible, no una garantía de captura continua de toda la sesión. Los HTTP fallidos de mocks eran esperados y no se clasifican automáticamente como excepciones JS.

Incidencias de herramienta resueltas: una ejecución HTTP en sandbox no pudo abrir socket; la repetición con permiso contra localhost completó la matriz real. Algunos intentos de selector esperaban textos/control distintos de los realmente implementados; se inspeccionó el DOM y se verificó la respuesta correcta. No se corrigió producto para acomodar un selector de QA equivocado. Una captura transitoria tras resize se descartó y se sustituyó por captura estable.

Desviación de privacidad a revisar: al inspeccionar el seed, un filtro de redacción no cubrió un comentario en español y la salida de herramienta mostró la credencial de desarrollo documentada allí. No se reproduce su valor en este informe ni en capturas/JSON. No se imprimieron access/refresh tokens ni se cambiaron contraseñas. El Tech Lead debe revisar si esa credencial se utiliza fuera de este entorno local; cualquier rotación requiere autorización y queda fuera de FE-08. No hay evidencia aquí de exposición pública ni de acceso no autorizado, pero la salida de herramienta no puede deshacerse.

No ejecutado: zoom 200 %, lector de pantalla, otros motores de navegador, organización real B, descarga guardada ni writes reales de negocio. Son puntos de QA manual, no PASS inventados.

## 12. Archivos añadidos, modificados y eliminados

Total: **19 archivos: 14 modificados, 5 creados, 0 eliminados**. Base para rutas: `C:/Users/Sewas/proyecto`.

Modificados:

1. `cidrix-web/src/app/layouts/AppLayout.tsx`
2. `cidrix-web/src/features/dashboard/components/WorkloadPanel.tsx`
3. `cidrix-web/src/features/tickets/components/AttachmentsPanel.tsx`
4. `cidrix-web/src/features/tickets/components/CreateTicketDialog.tsx`
5. `cidrix-web/src/features/tickets/components/CreateTicketDialog.test.tsx`
6. `cidrix-web/src/features/tickets/components/TicketActions.tsx`
7. `cidrix-web/src/features/tickets/components/TicketDialog.tsx`
8. `cidrix-web/src/features/tickets/components/TicketFiltersPanel.tsx`
9. `cidrix-web/src/features/tickets/components/TicketTimeline.tsx`
10. `cidrix-web/src/features/tickets/components/TicketsList.tsx`
11. `cidrix-web/src/features/tickets/pages/TicketDetailPage.tsx`
12. `cidrix-web/src/features/tickets/pages/TicketDetailPage.test.tsx`
13. `cidrix-web/src/styles/globals.css`
14. `cidrix-web/src/styles/tokens.css`

Creados:

1. `cidrix-web/src/features/tickets/hooks/useTicketDialogFocus.ts`
2. `cidrix-web/src/features/tickets/components/TicketDialog.test.tsx`
3. `cidrix-web/src/features/tickets/components/TicketActions.test.tsx`
4. `cidrix-web/src/styles/tokens.test.ts`
5. `docs/FE-08-implementation-review.md`

Resumen de `git diff --stat` para archivos previamente seguidos:

```text
 cidrix-web/src/app/layouts/AppLayout.tsx           |  2 +-
 .../dashboard/components/WorkloadPanel.tsx         |  6 +-
 .../tickets/components/AttachmentsPanel.tsx        |  2 +-
 .../tickets/components/CreateTicketDialog.test.tsx | 25 ++++++
 .../tickets/components/CreateTicketDialog.tsx      | 35 ++------
 .../features/tickets/components/TicketActions.tsx  | 44 ++++++----
 .../features/tickets/components/TicketDialog.tsx   | 15 +++-
 .../tickets/components/TicketFiltersPanel.tsx      |  2 +-
 .../tickets/components/TicketTimeline.tsx          |  4 +-
 .../features/tickets/components/TicketsList.tsx    |  2 +-
 .../tickets/pages/TicketDetailPage.test.tsx        | 95 +++++++++++++++++++++-
 .../features/tickets/pages/TicketDetailPage.tsx    | 56 +++++++++++--
 cidrix-web/src/styles/globals.css                  |  2 -
 cidrix-web/src/styles/tokens.css                   |  2 +-
 14 files changed, 223 insertions(+), 69 deletions(-)
```

Ese comando no incluye los cinco archivos nuevos sin seguimiento; se revisaron directamente. No se hizo git add para hacerlos aparecer en el diff.

## 13. Dependencias y configuración

Sin cambios en package.json, package-lock.json, `.env`, Docker, Prisma, seed o backend. Sin instalaciones/actualizaciones de dependencias ni nuevas librerías de UI/E2E. No se alteraron API client, AuthProvider/session manager, endpoints ni reglas backend de BE-07/BE-08.

El helper temporal usa únicamente módulos integrados de Node y fixtures sintéticos; quedó fuera del repo y detenido. La única configuración de QA fue una variable de entorno del proceso temporal.

## 14. Cambios sobre datos de QA

No se realizaron POST/PATCH/DELETE reales de tickets, comentarios, adjuntos, notificaciones ni Settings. No se crearon usuarios/organizaciones ni se ejecutó seed. No hubo borrado de datos ajenos ni nada que requiriese restauración de negocio.

Las sesiones reales sí realizaron login/logout y los mecanismos normales de cookies/refresh; esto puede crear, rotar y revocar registros de autenticación, y no se afirma que la base de datos completa haya sido inmutable. Se cerraron las sesiones de QA.

Todas las mutaciones funcionales se dirigieron exclusivamente al servidor en memoria 3002. Sus reinicios descartaron fixtures; nunca se conectó a PostgreSQL. El archivo de upload contiene solo texto sintético. Capturas y JSON temporales no contienen tokens ni credenciales de acceso.

La preferencia real America/Lima quedó igual porque nunca fue modificada, no porque se haya enviado un PATCH de restauración. Las pruebas de Europe/Madrid ocurrieron solo en memoria.

## 15. Deuda y recomendaciones posteriores

- Producto: definir recuperación de contraseña y destinos/contenido legal. No se implementan en FE-08.
- Revisar la incidencia de redacción de la sección 11 y confirmar que la credencial del seed se limita a desarrollo; no se hizo rotación ni se modificó Auth.
- QA antes de aprobar: zoom 200 %, lector de pantalla, descarga real a disco, navegadores soportados y dos organizaciones controladas. Las capturas no sustituyen esas verificaciones.
- Mantener la separación actual entre preferencia IANA de Settings y agregación UTC; cualquier cambio necesita contrato backend aprobado.
- Revisar compatibilidad de inert y futura política de modales anidados si se añaden flujos nuevos.
- Los tests numéricos no cubren todas las combinaciones de colores con alpha/estados; ampliar auditoría de accesibilidad de producto posteriormente.
- No se confirmó un nuevo defecto backend durante esta fase. Los 403 de permisos fueron correctos. No se reabre BUG-R2-01 ni se implementa una hipotética FE-09.

## 16. Estado Git final

Rama: `codex/fe-08-polish`. HEAD/main/origin/main local conservan el SHA base. Índice sin cambios staged.

`git status --short` esperado y contrastado con los cambios de esta entrega:

```text
 M cidrix-web/src/app/layouts/AppLayout.tsx
 M cidrix-web/src/features/dashboard/components/WorkloadPanel.tsx
 M cidrix-web/src/features/tickets/components/AttachmentsPanel.tsx
 M cidrix-web/src/features/tickets/components/CreateTicketDialog.test.tsx
 M cidrix-web/src/features/tickets/components/CreateTicketDialog.tsx
 M cidrix-web/src/features/tickets/components/TicketActions.tsx
 M cidrix-web/src/features/tickets/components/TicketDialog.tsx
 M cidrix-web/src/features/tickets/components/TicketFiltersPanel.tsx
 M cidrix-web/src/features/tickets/components/TicketTimeline.tsx
 M cidrix-web/src/features/tickets/components/TicketsList.tsx
 M cidrix-web/src/features/tickets/pages/TicketDetailPage.test.tsx
 M cidrix-web/src/features/tickets/pages/TicketDetailPage.tsx
 M cidrix-web/src/styles/globals.css
 M cidrix-web/src/styles/tokens.css
?? cidrix-web/src/features/tickets/components/TicketActions.test.tsx
?? cidrix-web/src/features/tickets/components/TicketDialog.test.tsx
?? cidrix-web/src/features/tickets/hooks/
?? cidrix-web/src/styles/tokens.test.ts
?? docs/FE-08-implementation-review.md
```

Sin git add, commit, push, PR, merge, rebase, stash ni eliminación de ramas/worktrees. `main` no fue alterado por la implementación.

## 17. Veredicto final

**READY WITH MINOR ISSUES.** Los ocho grupos de correcciones están verificados por tests y/o reproducciones de navegador; las 307 pruebas previas siguen presentes y el total final es 324. Los gates automatizados pasan. El diff está limitado a frontend, sus pruebas y este informe.

Los pendientes son verificaciones manuales/producto explícitas, no P0/P1 confirmados ocultos. El Tech Lead debe revisar especialmente el hook de foco, el lock de mutaciones, el reinicio de estado por sesión/ticket y el ajuste del gris secundario. La aprobación no se sustituye por esta implementación.

También se requiere revisar la desviación de privacidad de la sección 11; no se declara cumplimiento absoluto del requisito de evitar credenciales en toda salida de herramientas.

**FE-08 lista para revisión del Tech Lead y QA manual.** Se detiene el trabajo aquí; sin commit/push y sin continuar con otra fase.

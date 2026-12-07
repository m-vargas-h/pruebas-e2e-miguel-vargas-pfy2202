# Pruebas E2E · Viajes Horizonte

Pruebas unitarias e integradas con **Jest** y **React Testing Library**, y pruebas end-to-end (E2E) con **Cypress**, para la aplicación de agencia de viajes *Viajes Horizonte*. Todas las llamadas al backend (API REST de destinos y API GraphQL de vuelos y hoteles) se simulan con **MSW (Mock Service Worker)**, tanto en Jest como en el navegador que usa Cypress.

**Sitio publicado:** https://m-vargas-h.github.io/pruebas-e2e-miguel-vargas-pfy2202/

Este repositorio parte de las pruebas unitarias de la semana 6, agrega las pruebas E2E con Cypress y amplía las pruebas unitarias según la retroalimentación recibida, sin cambiar el funcionamiento de la aplicación.

## Resultado

| Tipo de prueba | Herramientas | Archivos | Pruebas | Estado |
|----------------|--------------|:--------:|:-------:|:------:|
| Unitarias e integradas | Jest + React Testing Library + MSW | 21 | 93 | ✅ todas aprobadas |
| End-to-end (E2E) | Cypress + MSW en el navegador | 1 | 5 | ✅ todas aprobadas |
| Linting | ESLint | — | — | ✅ sin errores |

### Cobertura de las pruebas unitarias

| Métrica | Cobertura | Requerido |
|---------|-----------|-----------|
| Sentencias (% Stmts) | **98,8 %** | 60 % |
| Funciones (% Funcs) | **98,66 %** | 60 % |
| Líneas (% Lines) | **99,44 %** | 60 % |
| Ramas (% Branch) | 92,61 % | — |

<img src="docs/capturas/cobertura/cobertura-terminal-1.png" alt="Resultado de npm run test:coverage en la terminal (inicio de la tabla)" width="700">
<img src="docs/capturas/cobertura/cobertura-terminal-2.png" alt="Resultado de npm run test:coverage en la terminal (final de la tabla y resumen)" width="700">

<img src="docs/capturas/cobertura/cobertura-html.png" alt="Reporte HTML de cobertura" width="700">

### Pruebas E2E

<img src="docs/capturas/cypress/cypress-open.png" alt="Cypress con las 5 pruebas E2E aprobadas" width="700">

<img src="docs/capturas/cypress/cypress-run.png" alt="Resultado de npm run cypress:run en la terminal" width="700">

## Ejecutar las pruebas

```bash
npm install
```

### Pruebas unitarias (Jest)

```bash
npm test                  # ejecuta todas las pruebas
npm run test:coverage     # pruebas + reporte de cobertura
```

Con cobertura, la tabla se muestra en la terminal y además se genera un reporte HTML en `coverage/lcov-report/index.html` (la carpeta `coverage` está en `.gitignore`).

### Pruebas E2E (Cypress)

Igual que en la guía, se usan **dos terminales**: una con la aplicación y otra con Cypress.

```bash
# Terminal 1: aplicación en http://localhost:5173/pruebas-e2e-miguel-vargas-pfy2202/
npm run dev

# Terminal 2: interfaz de Cypress (E2E Testing → navegador → agencia.cy.js)
npx cypress open          # o: npm run cypress:open

# Terminal 2: ejecución sin interfaz, con el resumen en la terminal
npm run cypress:run
```

### Linting

```bash
npm run lint
```

## Pruebas E2E con Cypress

Las pruebas están en `cypress/e2e/agencia.cy.js`. Cada una abre la aplicación real en el navegador (`cy.visit` en el `beforeEach`) y la recorre como lo haría un usuario: hace clic en el menú, escribe en el buscador, elige opciones y revisa lo que aparece en pantalla.

| # | Prueba | Flujo del usuario | Integración que valida |
|:-:|--------|-------------------|------------------------|
| 1 | Página de inicio | Ve el encabezado, el menú y los 7 accesos rápidos a destinos | REST `GET /api/destinos` |
| 2 | Destinos y filtros | Entra a Destinos, filtra por continente (Europa → 2), busca "peru" → Cusco, busca sin resultados y limpia los filtros | REST `GET /api/destinos` |
| 3 | Detalle de un destino | Abre Cusco, revisa los 3 vuelos ordenados por precio (el agotado aparece "Sin disponibilidad") y cambia a la pestaña Hoteles | REST `GET /api/destinos/cusco` + GraphQL `ObtenerVuelos` y `ObtenerHoteles` |
| 4 | Armar un viaje | Elige un vuelo y un hotel, el contador del menú sube a 1 y 2, abre Mi viaje, revisa el total ($ 1.012.900) y al cambiar a 2 pasajeros se recalcula ($ 1.402.800) | Estado global (Context + `localStorage`) |
| 5 | Error del servidor | Elige "Error 500" en el simulador del pie de página, ve el mensaje de error, vuelve a "Normal", pulsa Reintentar y se cargan los destinos | Manejo de errores con MSW |

| Inicio | Destinos | Detalle |
|:------:|:--------:|:-------:|
| <img src="docs/capturas/cypress/e2e-1-inicio.png" alt="Prueba E2E 1: inicio" width="260"> | <img src="docs/capturas/cypress/e2e-2-destinos.png" alt="Prueba E2E 2: destinos y filtros" width="260"> | <img src="docs/capturas/cypress/e2e-3-detalle.png" alt="Prueba E2E 3: detalle con vuelos y hoteles" width="260"> |

| Mi viaje | Error y reintento |
|:--------:|:-----------------:|
| <img src="docs/capturas/cypress/e2e-4-mi-viaje.png" alt="Prueba E2E 4: Mi viaje con el total" width="260"> | <img src="docs/capturas/cypress/e2e-5-error.png" alt="Prueba E2E 5: error 500 y reintento" width="260"> |

### Cómo funciona MSW en las pruebas E2E

- `src/main.jsx` inicia el worker de MSW (`src/mocks/browser.js` + `public/mockServiceWorker.js`) **antes** de renderizar la aplicación. Así, el navegador que abre Cypress recibe las respuestas de los mismos handlers que usan las pruebas unitarias (`src/mocks/handlers.js`).
- Como las respuestas son fijas, las pruebas pueden comprobar datos exactos: cantidad de destinos, orden por precio, nombres y totales.
- La prueba 5 usa el **simulador del pie de página**, que cambia la respuesta de todos los endpoints. El escenario se guarda en `sessionStorage`, por eso se mantiene después de `cy.reload()`.
- Cypress limpia `localStorage` y `sessionStorage` entre pruebas, así que cada una parte con el plan de viaje vacío y el escenario "Normal".

### Configuración de Cypress

| Archivo | Contenido |
|---------|-----------|
| `cypress.config.js` | Configuración E2E generada por `npx cypress open` |
| `cypress/e2e/agencia.cy.js` | Las 5 pruebas E2E |
| `cypress/support/` | Archivos de soporte generados por Cypress |
| `package.json` | Scripts `cypress:open` y `cypress:run` |
| `.gitignore` | Excluye `cypress/videos` y `cypress/screenshots` |

## Pruebas unitarias e integradas (Jest + RTL)

### Tecnologías

| Herramienta | Uso |
|-------------|-----|
| Jest 30 | Ejecuta las pruebas, aserciones (`expect`), funciones simuladas (`jest.fn`, `jest.spyOn`) y cobertura |
| React Testing Library 16 | Renderiza componentes y busca elementos como los ve el usuario (rol, texto, etiqueta) |
| `@testing-library/user-event` | Simula interacciones reales: clics, escritura, selección de opciones, pasar el mouse |
| `@testing-library/jest-dom` | Aserciones sobre el DOM: `toBeInTheDocument`, `toHaveAttribute`, `toBeDisabled`… |
| MSW 2 (`msw/node`) | Responde las peticiones REST y GraphQL durante las pruebas |
| `jest-fixed-jsdom` | Entorno jsdom con `fetch`, `Response` y `TextEncoder` de Node, que MSW 2 necesita |
| Babel | Compila JSX e `import.meta.env` solo para Jest (Vite compila la app por su cuenta) |

### Configuración

| Archivo | Contenido |
|---------|-----------|
| `package.json` → `"jest"` | Entorno `jest-fixed-jsdom`, archivo de preparación, transformación con Babel, mapeo de `.css` y archivos incluidos en la cobertura |
| `babel.config.cjs` | Presets de Babel para Node y JSX, y reemplazo de `import.meta.env` |
| `src/setupTests.js` | Carga `jest-dom`, sube a 3 segundos la espera de `findBy`/`waitFor` (las páginas se cargan con `React.lazy`) e inicia el servidor MSW; después de cada prueba restablece los handlers, el escenario del simulador y el almacenamiento |
| `src/mocks/server.js` | `setupServer` de MSW con los mismos handlers que usa el navegador |
| `src/test-utils/renderizar.jsx` | `renderizar(ui, { ruta })`: monta un componente con Apollo, el plan de viaje y `MemoryRouter`, igual que `App`. `guardarPlan()` deja un plan en `localStorage` antes de renderizar |

Detalles de la configuración:
- **`collectCoverageFrom`** mide el código de la aplicación y también el backend simulado que define su comportamiento (`mocks/handlers.js` y `mocks/escenario.js`). Quedan fuera solo `main.jsx` (arranque, verificado por las pruebas E2E), los datos fijos (`mocks/datos/`), los arranques de MSW (`browser.js`, `server.js`) y los propios archivos de prueba.
- **`transformIgnorePatterns`** permite que Babel compile tres dependencias internas de MSW que solo se publican como módulos ES.
- Cada render crea un **cliente Apollo con caché vacía**, para que una prueba no reciba los vuelos u hoteles que cargó otra.

### Simulación del backend con MSW

Las pruebas usan los mismos handlers de la aplicación (`src/mocks/handlers.js`), así que validan el frontend contra las mismas respuestas que se ven en el navegador. No se simula `fetch` con `jest.fn()` ni se usa `MockedProvider` de Apollo: las peticiones salen realmente y MSW las responde.

- **Sin retraso en las pruebas:** el retraso de 800 ms del mock se omite cuando `NODE_ENV` es `test`.
- **Errores por prueba:** `server.use(...)` reemplaza un handler solo durante una prueba, por ejemplo un estado 500, una falla de red o un `errors` de GraphQL. También se usa el escenario del simulador (`cambiarEscenario`).
- **Ninguna petición sin mock:** el servidor se inicia con `onUnhandledRequest: 'error'`, así una llamada sin handler hace fallar la prueba.

```js
// Ejemplo: la API GraphQL falla con un 500 y el usuario reintenta
server.use(graphql.query('ObtenerHoteles', () => HttpResponse.json({}, { status: 500 })))
await abrirDestino()
await userEvent.click(screen.getByRole('button', { name: 'Hoteles' }))
const alerta = await screen.findByRole('alert')

server.resetHandlers()
await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
expect(await screen.findByText('3 hoteles · ordenados por precio')).toBeInTheDocument()
```

### Organización de las pruebas

Las pruebas están en `src/__tests__/`, con la misma estructura de carpetas que el código que prueban. Los archivos marcados con 🆕 se agregaron esta semana y los marcados con ➕ se ampliaron.

| Archivo | Pruebas | Qué valida |
|---------|:------:|------------|
| `App.test.jsx` | 1 | La app completa carga el inicio con los 7 destinos desde la API REST |
| `api/cache.test.js` 🆕 | 3 | Vigencia de la caché, petición compartida entre componentes y cancelación cuando nadie la espera |
| `api/clienteApi.test.js` ➕ | 8 | Respuesta correcta, 404, 500, falla de red, respuesta que no es JSON, petición cancelada, tiempo de espera agotado y error HTTP sin cuerpo JSON |
| `api/destinosApi.test.js` 🆕 | 4 | Precarga de destinos, precarga omitida si ya está en caché, precarga fallida y lista con formato inválido |
| `api/errores.test.js` | 5 | `ErrorApi` (título, sugerencia, si se puede reintentar) y traducción de estados HTTP |
| `graphql/cliente.test.js` 🆕 | 2 | Tiempo límite del cliente Apollo, con y sin señal de cancelación |
| `graphql/errores.test.js` ➕ | 4 | Tiempo agotado, falla de red, error desconocido y respuesta GraphQL que no es JSON |
| `mocks/escenario.test.js` 🆕 | 4 | Escenario inicial, cambio y guardado en `sessionStorage`, escenario inexistente y lista de escenarios |
| `utils/formato.test.js` | 4 | Precios en formato chileno, fechas, plurales y noches entre fechas |
| `utils/validaciones.test.js` | 5 | Validación del formato de destinos, vuelos y hoteles |
| `context/ViajeProvider.test.jsx` | 8 | Estado global del plan: elegir y quitar opciones, cambio de destino, límites, plan guardado corrupto |
| `components/Boton.test.jsx` | 2 | Botón o enlace según sus props |
| `components/Header.test.jsx` | 4 | Menú, enlace activo según la ruta y contador de opciones elegidas |
| `components/SimuladorBackend.test.jsx` | 2 | Cambio de escenario del backend y guardado en `sessionStorage` |
| `components/pages/Home.test.jsx` 🆕 | 3 | Error y reintento, accesos rápidos a los 7 destinos y precarga al pasar el mouse |
| `components/pages/Destinos.test.jsx` | 5 | Carga, filtro por continente, búsqueda sin tildes, limpiar filtros y datos de respaldo cuando falla la actualización |
| `components/pages/Destinos.errores.test.jsx` | 3 | Formato inválido, error 500 y sin conexión con "Reintentar" (archivo aparte para partir sin caché) |
| `components/pages/DetalleDestino.test.jsx` ➕ | 16 | Destino por REST, vuelos y hoteles por GraphQL ordenados por precio, filtro de disponibilidad en vuelos y hoteles, elegir vuelo y hotel, 404 y 7 tipos de error GraphQL |
| `components/pages/MiViaje.test.jsx` | 8 | Cálculo del total, cambio de pasajeros y noches, límites, aviso de fechas y vaciar el plan |
| `components/pages/NoEncontrada.test.jsx` | 1 | Una ruta inexistente muestra la página 404 dentro del layout |
| `flujos/PlanificarViaje.test.jsx` | 1 | Flujo completo del usuario: inicio → buscar destino → elegir vuelo y hotel → Mi viaje con el total |

Criterios seguidos:
- Los elementos se buscan **por rol y nombre accesible** (`getByRole('button', { name: 'Reintentar' })`) y no por clases CSS, igual que los encontraría un usuario o un lector de pantalla.
- Cada prueba deja todo como lo encontró: `setupTests.js` restablece handlers, escenario, `localStorage` y `sessionStorage`.
- Además del caso correcto, se prueban los estados de **carga, error, lista vacía y datos de respaldo**.

### Mejoras según la retroalimentación de la semana 6

| Oportunidad de mejora | Qué se hizo |
|-----------------------|-------------|
| Ampliar las ramas pendientes en el cliente de API y las consultas GraphQL | Nuevas pruebas para tiempo de espera agotado, errores HTTP sin cuerpo JSON, respuestas GraphQL que no son JSON, el `fetch` con tiempo límite de Apollo, la caché y la precarga. `clienteApi.js`, `destinosApi.js`, `graphql/cliente.js` y `graphql/errores.js` quedan al 100 % de sentencias, funciones y líneas |
| Verificar el arranque de la aplicación y los archivos excluidos de la cobertura | El arranque (`main.jsx`: inicio del worker de MSW y render) se verifica con las 5 pruebas E2E, que abren la aplicación real en el navegador. `mocks/handlers.js` y `mocks/escenario.js` ahora se incluyen en la cobertura, con pruebas propias para el escenario |
| Mantener las pruebas actualizadas con nuevos escenarios | Se agregaron pruebas para la página de inicio y la selección de hoteles, y las pruebas E2E cubren los recorridos completos y el escenario de error del simulador |

## Linting

El proyecto usa **ESLint** con la configuración de Vite (`eslint.config.js`): reglas recomendadas de JavaScript, reglas de hooks de React y Fast Refresh. Además:

- Los archivos de prueba de Jest tienen habilitados los globales `describe`, `test`, `expect` y `jest`.
- La prueba de Cypress comienza con `/* eslint-disable no-undef */`, igual que el ejemplo de la guía, porque Cypress entrega `describe`, `it` y `cy` como globales.
- Se ignoran `dist`, `coverage` y `public/mockServiceWorker.js` (generado por MSW).

<img src="docs/capturas/lint/eslint.png" alt="npm run lint sin errores" width="700">

## Diferencias con el ejemplo de la guía

| Guía | Este proyecto | Motivo |
|------|---------------|--------|
| Create React App con `npm start` en `http://localhost:3000` | Vite con `npm run dev` en `http://localhost:5173/pruebas-e2e-miguel-vargas-pfy2202/` | El proyecto usa Vite y se publica en GitHub Pages bajo un subdirectorio |
| `npx msw init ./public` al configurar Cypress | No hizo falta | El worker de MSW ya estaba en `public/` y se inicia en `main.jsx` desde la semana 5 |
| Navegador Chrome en Cypress | Electron (incluido en Cypress) | Es el navegador que Cypress detectó en el equipo. Las pruebas y los resultados son los mismos |
| `fetch` simulado con `jest.fn()` y GraphQL con `MockedProvider` | MSW para REST y GraphQL | Las instrucciones piden MSW para todas las integraciones con el backend |
| Pruebas unitarias junto a cada componente | Carpeta `src/__tests__/` | Separa las pruebas del código de la aplicación |

## La aplicación

Agencia de viajes donde el usuario explora destinos, revisa los vuelos y hoteles de cada uno y arma su viaje con el costo total.

| Ruta | Página | Datos |
|------|--------|-------|
| `/` | Inicio | REST `/api/destinos` |
| `/destinos` | Destinos: filtro por continente y búsqueda | REST `/api/destinos` |
| `/destinos/:destinoId` | Detalle: pestañas Vuelos y Hoteles, filtro de disponibilidad y orden por precio | REST `/api/destinos/:id` + GraphQL `ObtenerVuelos` y `ObtenerHoteles` |
| `/mi-viaje` | Mi viaje: resumen, pasajeros, noches y total | Estado global (Context + `localStorage`) |
| `*` | No encontrada | — |

**Tecnologías:** React 19 + Vite, React Router v7, Apollo Client 4, MSW 2 y Tailwind CSS v4.

El selector del pie de página (*Simular respuesta del servidor*) cambia la respuesta de todos los endpoints: normal, error 500, sin conexión, respuesta lenta o formato inválido. Las pruebas unitarias y la prueba E2E de errores lo usan para revisar el manejo de errores.

### Estructura del proyecto

```
cypress/
├── e2e/            Pruebas E2E (agencia.cy.js)
└── support/        Archivos de soporte de Cypress
src/
├── __tests__/      Pruebas unitarias e integradas (Jest + React Testing Library)
├── api/            Cliente REST, rutas de destinos, caché y errores
├── components/     Componentes reutilizables (tarjetas, filtros, mensajes, layout)
│   └── pages/      Home, Destinos, DetalleDestino, MiViaje, NoEncontrada
├── constants/      Configuración de la API y límites del plan de viaje
├── context/        Contexto y proveedor del plan de viaje
├── graphql/        Cliente Apollo, consultas gql y traducción de errores
├── hooks/          useConsulta (REST), useConsultaGraphql (Apollo), useViaje
├── mocks/          Handlers REST y GraphQL, worker (navegador), server (pruebas) y datos
├── routes/         Definición de rutas
├── test-utils/     Render con proveedores para las pruebas
├── utils/          Formato de precios y fechas, validaciones
└── setupTests.js   Preparación de Jest y MSW
cypress.config.js   Configuración de Cypress
```

## Pruebas en navegadores (semana 6)

Además de las pruebas automatizadas, la aplicación se revisó manualmente en tres navegadores:

| Navegador | Versión | Motor | Dispositivo | Sistema operativo |
|-----------|---------|-------|-------------|-------------------|
| Brave | 1.100.59 (64 bits) | Chromium 158.0.8127.92 | PC | Windows 11 Home 25H2 (compilación 26200.9974) |
| Opera GX | 3.3.19 | Chromium 157.0.8103.50 | Teléfono Xiaomi 14T | Android 16 (HyperOS 3.0.303.0) |
| Safari | 27.2 | WebKit | Tablet iPad | iPadOS 27.2.1 |

**Compatibilidad:** Tailwind CSS v4 requiere Chromium 111+ y Safari 16.4+. El tiempo límite de las peticiones usa `AbortSignal.any` (Chromium 116+, Safari 17.4+). Los tres navegadores probados superan estas versiones.

### Comparación de una misma vista

| Vista | Brave · PC | Safari · iPad | Opera GX · Teléfono |
|-------|:----------:|:-------------:|:-------------------:|
| Destinos | <img src="docs/capturas/pc/prueba-2-destinos.png" alt="Destinos en Brave" width="320"> | <img src="docs/capturas/tablet/prueba-2-destinos.png" alt="Destinos en Safari" width="220"> | <img src="docs/capturas/telefono/prueba-2-destinos.png" alt="Destinos en Opera GX" width="140"> |
| Detalle de destino | <img src="docs/capturas/pc/prueba-3-detalle.png" alt="Detalle en Brave" width="320"> | <img src="docs/capturas/tablet/prueba-3-detalle.png" alt="Detalle en Safari" width="220"> | <img src="docs/capturas/telefono/prueba-3-detalle.png" alt="Detalle en Opera GX" width="140"> |
| Mi viaje | <img src="docs/capturas/pc/prueba-6-mi-viaje.png" alt="Mi viaje en Brave" width="320"> | <img src="docs/capturas/tablet/prueba-6-mi-viaje.png" alt="Mi viaje en Safari" width="220"> | <img src="docs/capturas/telefono/prueba-6-mi-viaje.png" alt="Mi viaje en Opera GX" width="140"> |
| Error simulado | <img src="docs/capturas/pc/prueba-8-error.png" alt="Error en Brave" width="320"> | <img src="docs/capturas/tablet/prueba-8-error.png" alt="Error en Safari" width="220"> | <img src="docs/capturas/telefono/prueba-8-error.png" alt="Error en Opera GX" width="140"> |

Las capturas de las 9 pruebas en cada navegador están en [`docs/capturas/pc`](docs/capturas/pc), [`docs/capturas/tablet`](docs/capturas/tablet) y [`docs/capturas/telefono`](docs/capturas/telefono). Los archivos tienen el mismo nombre en las tres carpetas (`prueba-1-inicio.png` … `prueba-9-responsivo.png`).

## Instalación y ejecución

```bash
npm install
npm run dev               # servidor de desarrollo
npm run test:coverage     # pruebas unitarias con cobertura
npm run cypress:run       # pruebas E2E (con npm run dev corriendo)
npm run lint              # revisión con ESLint
npm run build             # build de producción
```

## Despliegue

```bash
npm run deploy
```

Genera el build y lo publica en la rama `gh-pages`. El build incluye `404.html`, para que al recargar una ruta interna en GitHub Pages siga funcionando, y `mockServiceWorker.js`, para que MSW responda las APIs también en el sitio publicado. En el repositorio: **Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`**.

# Pruebas E2E · Viajes Horizonte

Pruebas unitarias e integradas con **Jest** y **React Testing Library**, y pruebas end-to-end (E2E) con **Cypress**, para la aplicación de agencia de viajes *Viajes Horizonte*. Todas las llamadas al backend (API REST de destinos y API GraphQL de vuelos y hoteles) se simulan con **MSW (Mock Service Worker)**.

Desarrollo Frontend II (PFY2202) · Semana 7 · Actividad formativa "Garantizando la calidad en componentes frontend".

**Sitio publicado:** https://m-vargas-h.github.io/pruebas-e2e-miguel-vargas-pfy2202/

La aplicación es la de la evaluación sumativa anterior ([viajes-miguel-vargas-pfy2202](https://github.com/m-vargas-h/viajes-miguel-vargas-pfy2202)). Este repositorio parte de las pruebas unitarias de la semana 6 ([pruebas-unitarias-miguel-vargas-pfy2202](https://github.com/m-vargas-h/pruebas-unitarias-miguel-vargas-pfy2202)) y agrega las pruebas E2E, sin cambiar el funcionamiento de la aplicación.

## Resultado

**16 archivos de prueba · 72 pruebas · todas aprobadas**

| Métrica | Cobertura | Requerido |
|---------|-----------|-----------|
| Sentencias (% Stmts) | **97,5 %** | 50 % |
| Funciones (% Funcs) | **96,21 %** | 50 % |
| Líneas (% Lines) | **97,79 %** | 50 % |
| Ramas (% Branch) | 90,64 % | — |

<img src="docs/capturas/cobertura/cobertura-terminal.png" alt="Resultado de npm test -- --coverage en la terminal" width="700">
<img src="docs/capturas/cobertura/cobertura-terminal1.png" alt="Resultado de npm test -- --coverage en la terminal" width="700">

<img src="docs/capturas/cobertura/cobertura-html.png" alt="Reporte HTML de cobertura" width="700">

## Ejecutar las pruebas

```bash
npm install
npm test                  # ejecuta todas las pruebas
npm test -- --coverage    # pruebas + reporte de cobertura
```

Con `--coverage` la tabla se muestra en la terminal y además se genera un reporte HTML navegable en `coverage/lcov-report/index.html` (la carpeta `coverage` está en `.gitignore`).

## Tecnologías de prueba

| Herramienta | Uso |
|-------------|-----|
| Jest 30 | Ejecuta las pruebas, aserciones (`expect`), funciones simuladas (`jest.fn`) y cobertura |
| React Testing Library 16 | Renderiza componentes y busca elementos como los ve el usuario (rol, texto, etiqueta) |
| `@testing-library/user-event` | Simula interacciones reales: clics, escritura, selección de opciones |
| `@testing-library/jest-dom` | Aserciones sobre el DOM: `toBeInTheDocument`, `toHaveAttribute`, `toBeDisabled`… |
| MSW 2 (`msw/node`) | Responde las peticiones REST y GraphQL durante las pruebas |
| `jest-fixed-jsdom` | Entorno jsdom con `fetch`, `Response` y `TextEncoder` de Node, que MSW 2 necesita |
| Babel | Compila JSX e `import.meta.env` solo para Jest (Vite compila la app por su cuenta) |

## Configuración

| Archivo | Contenido |
|---------|-----------|
| `package.json` → `"jest"` | Entorno `jest-fixed-jsdom`, archivo de preparación, transformación con Babel, mapeo de `.css` y archivos incluidos en la cobertura |
| `babel.config.cjs` | Presets de Babel para Node y JSX, y reemplazo de `import.meta.env` |
| `src/setupTests.js` | Carga `jest-dom` e inicia el servidor MSW antes de las pruebas; después de cada prueba restablece los handlers, el escenario del simulador y el almacenamiento |
| `src/mocks/server.js` | `setupServer` de MSW con los mismos handlers que usa el navegador |
| `src/test-utils/renderizar.jsx` | `renderizar(ui, { ruta })`: monta un componente con Apollo, el plan de viaje y `MemoryRouter`, igual que `App`. `guardarPlan()` deja un plan en `localStorage` antes de renderizar |

Detalles de la configuración:
- **`collectCoverageFrom`** mide solo el código de la aplicación: se excluyen `main.jsx` (arranque del worker), `src/mocks/` (backend simulado) y los propios archivos de prueba.
- **`transformIgnorePatterns`** permite que Babel compile tres dependencias internas de MSW que solo se publican como módulos ES.
- Cada render crea un **cliente Apollo con caché vacía**, para que una prueba no reciba los vuelos u hoteles que cargó otra.

## Simulación del backend con MSW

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

## Organización de las pruebas

Las pruebas están en `src/__tests__/`, con la misma estructura de carpetas que el código que prueban.

| Archivo | Pruebas | Qué valida |
|---------|:------:|------------|
| `App.test.jsx` | 1 | La app completa carga el inicio con los 7 destinos desde la API REST |
| `api/clienteApi.test.js` | 6 | Respuesta correcta, 404, 500, falla de red, respuesta que no es JSON y petición cancelada |
| `api/errores.test.js` | 5 | `ErrorApi` (título, sugerencia, si se puede reintentar) y traducción de estados HTTP |
| `graphql/errores.test.js` | 3 | Tiempo agotado, falla de red y error desconocido en GraphQL |
| `utils/formato.test.js` | 4 | Precios en formato chileno, fechas, plurales y noches entre fechas |
| `utils/validaciones.test.js` | 5 | Validación del formato de destinos, vuelos y hoteles |
| `context/ViajeProvider.test.jsx` | 8 | Estado global del plan: elegir y quitar opciones, cambio de destino, límites, plan guardado corrupto |
| `components/Boton.test.jsx` | 2 | Botón o enlace según sus props |
| `components/Header.test.jsx` | 4 | Menú, enlace activo según la ruta y contador de opciones elegidas |
| `components/SimuladorBackend.test.jsx` | 2 | Cambio de escenario del backend y guardado en `sessionStorage` |
| `components/pages/Destinos.test.jsx` | 5 | Carga, filtro por continente, búsqueda sin tildes, limpiar filtros y datos de respaldo cuando falla la actualización |
| `components/pages/Destinos.errores.test.jsx` | 3 | Formato inválido, error 500 y sin conexión con "Reintentar" (archivo aparte para partir sin caché) |
| `components/pages/DetalleDestino.test.jsx` | 14 | Destino por REST, vuelos y hoteles por GraphQL ordenados por precio, filtro de disponibilidad, elegir y quitar opciones, 404 y 7 tipos de error GraphQL |
| `components/pages/MiViaje.test.jsx` | 8 | Cálculo del total, cambio de pasajeros y noches, límites, aviso de fechas y vaciar el plan |
| `components/pages/NoEncontrada.test.jsx` | 1 | Una ruta inexistente muestra la página 404 dentro del layout |
| `flujos/PlanificarViaje.test.jsx` | 1 | Flujo completo del usuario: inicio → buscar destino → elegir vuelo y hotel → Mi viaje con el total |

Criterios seguidos:
- Los elementos se buscan **por rol y nombre accesible** (`getByRole('button', { name: 'Reintentar' })`) y no por clases CSS, igual que los encontraría un usuario o un lector de pantalla.
- Cada prueba deja todo como lo encontró: `setupTests.js` restablece handlers, escenario, `localStorage` y `sessionStorage`.
- Además del caso correcto, se prueban los estados de **carga, error, lista vacía y datos de respaldo**.

### Diferencias con el ejemplo de la guía

| Guía | Este proyecto | Motivo |
|------|---------------|--------|
| Create React App (Jest ya configurado) | Vite + Jest configurado a mano | El proyecto de la semana 5 usa Vite |
| `fetch` simulado con `jest.fn()` y GraphQL con `MockedProvider` | MSW para REST y GraphQL | Las instrucciones piden MSW para todas las integraciones con el backend |
| Pruebas junto a cada componente | Carpeta `src/__tests__/` | Separa las pruebas del código de la aplicación |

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

El selector del pie de página (*Simular respuesta del servidor*) cambia la respuesta de todos los endpoints: normal, error 500, sin conexión, respuesta lenta o formato inválido. Las pruebas lo usan para revisar el manejo de errores.

### Estructura del proyecto

```
src/
├── __tests__/      Pruebas (Jest + React Testing Library)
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
```

## Pruebas en navegadores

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
npm test -- --coverage    # pruebas con cobertura
npm run lint              # revisión con ESLint
npm run build             # build de producción
```

## Despliegue

```bash
npm run deploy
```

Genera el build y lo publica en la rama `gh-pages`. El build incluye `404.html`, para que al recargar una ruta interna en GitHub Pages siga funcionando, y `mockServiceWorker.js`, para que MSW responda las APIs también en el sitio publicado. En el repositorio: **Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`**.

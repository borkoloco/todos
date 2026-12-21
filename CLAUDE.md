# Todos

Lista de tareas **simple a propósito**: agregar, ver, editar, marcar como hecha y eliminar. Santiago la quiere sencilla. Antes de sumar algo, preguntar si lo quiere.

## Estado (2026-12-21)

- React 19 + Vite 8, en **JavaScript** (no TypeScript: es su fuerte). API con Express 5 + `pg`, datos en Postgres.
- Funciones: agregar, ver, editar (título y notas), marcar, eliminar, filtrar (Todas / Pendientes / Hechas) y "Borrar hechas" (solo aparece si hay hechas).
- Modales: agregar, guardar una edición, eliminar y "Borrar hechas" piden confirmación. Guardar sin cambios no pregunta; marcar con la casilla tampoco. Tocar el texto de un todo abre su detalle.

### Front (`src/`)
- `useTodos.js`: hook con toda la lógica: `todos`, `loading`, `error`, `addTodo`, `updateTodo`, `deleteTodo` y `clearDone`. Llama a `/api/todos` con `fetch`: primero espera la respuesta del servidor y después actualiza el estado (no es optimista). Si algo falla, lo pone en `error`.
- `App.jsx`: arma la pantalla. Tiene solo el estado del filtro (`FILTERS`); los datos vienen del hook. Muestra "Cargando…" y los errores (`role="alert"`). Crea `confirm` con `useConfirm`, lo pasa a los hijos y muestra el modal una sola vez.
- `Modal.jsx`: la base de los modales (fondo, caja, título con `useId`, `role="dialog"`). Se cierra con Esc o con clic afuera.
- `ConfirmDialog.jsx` + `useConfirm.jsx`: `await confirm({ title, message, confirmLabel, danger })` devuelve `true` o `false`. Con `danger`, el botón es rojo y el foco arranca en Cancelar.
- `TodoDetail.jsx`: modal con título, estado (Pendiente/Hecho) y notas completas (o "Sin notas.").
- `AddTodoForm.jsx`: formulario para agregar, con su propio texto. Confirma y llama a `onAdd(title)` ya sin espacios; si cancela, el texto queda en el campo. Queda deshabilitado mientras carga, para que la lista que llega no pise un todo recién agregado.
- `TodoItem.jsx`: cada todo, con modo ver y modo editar (Guardar, y Cancelar o Esc). Solo la casilla marca como hecho; el texto es un `<button>` que abre `TodoDetail`. Las notas (opcionales) se escriben en un textarea del modo editar; en la lista se ven en una sola línea, cortadas, y completas en el detalle. El formulario de agregar no tiene notas, a propósito.
- `index.css`: tarjeta centrada, filtros tipo pastilla, hover y foco visibles. Variables y modo oscuro automático.

### API (`server/`)
- `app.js`: rutas `GET /api/todos`, `POST /api/todos` (título y notas opcionales), `PATCH /api/todos/:id` (título, `done` y/o notas; `notes: ""` las borra), `DELETE /api/todos/done` (borra las hechas; va antes de `/:id`) y `DELETE /api/todos/:id`. Valida el título (400) y devuelve 404 si no existe el todo o el id no es un uuid. Exporta `app` sin `listen`, para poder reusarla en Vercel.
- `index.js`: arranca la API en local (`PORT`, por defecto 3001). `db.js`: el `Pool` de `pg` con `DATABASE_URL`.
- `schema.sql`: tabla `todos` (`id uuid`, `title`, `done`, `notes`, `created_at`). `notes` se agrega con `alter table ... add column if not exists`, para las bases que ya tenían la tabla. `setup.js` la crea o la pone al día; se puede correr varias veces.
- En local, Vite manda `/api` a `localhost:3001` (proxy en `vite.config.js`).

### Base de datos
- La conexión va en `DATABASE_URL`, dentro de `.env.local` (git lo ignora por `*.local`; él pone usuario y password). `.env.example` es la plantilla que sí se sube.
- Local: Postgres 15 en `localhost:5432`, base `todos_db`, usuario `postgres`. Tabla ya creada.
- Producción: Neon, cuando deploye en Vercel.

### Tests y comandos
- `src/App.test.jsx`: 21 tests del front con Vitest + Testing Library: cada acción, los modales (confirmar, cancelar, Esc, clic afuera, foco en Cancelar al borrar), el detalle y dos de errores. El helper `answerDialog` toca un botón dentro del modal. `src/setupTests.js` reemplaza `fetch` por una API falsa en memoria que responde como `server/app.js`. No tocan la base.
- `server/app.test.js`: 13 tests de la API con Vitest + Supertest, contra una base real de prueba `todos_test` (se crea sola, y la tabla se vacía antes de cada test). La URL sale de `TEST_DATABASE_URL`, o si no está, de `DATABASE_URL` cambiando el nombre de la base. Se niega a correr si la base no termina en `_test`. Si no hay URL (por ejemplo, en CI), se saltean.
- Comandos: `npm run dev` (front) y `npm run dev:api` (API) en dos terminales; `npm run db:setup`, `npm test`, `npm run build`, `npm run lint`.
- Git: rama `main`, conectada a GitHub en https://github.com/borkoloco/todos (`origin`).

## Pendiente: deploy (lo hacemos más adelante)

Todavía no creó el proyecto en Vercel ni la base en Neon. Cuando lo retome:
1. Él crea el proyecto en Vercel (conectado al repo de GitHub) y la base en Neon.
2. Adaptar `server/app.js` a una función de Vercel (ya exporta `app` sin `listen`).
3. Cargar en Vercel `DATABASE_URL` de Neon (con `?sslmode=require`).
4. Correr `db:setup` contra Neon para crear la tabla.

## Además

Le sirve de práctica para live coding de entrevistas (CRUD en React). Si pide explicaciones, explicar paso a paso y en simple.

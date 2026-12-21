# Todos

Lista de tareas **simple a propósito**: agregar, ver, editar, marcar como hecha y eliminar. Santiago la quiere sencilla. Antes de sumar algo, preguntar si lo quiere.

## Estado (2026-12-21)

- React 19 + Vite 8, en **JavaScript** (no TypeScript: es su fuerte).
- `src/App.jsx`: estado de la lista, formulario para agregar, y `addTodo`, `updateTodo` y `deleteTodo`. Guarda en `localStorage` con la clave `todos`.
- `src/TodoItem.jsx`: cada todo, con modo ver y modo editar (Guardar, y Cancelar o Esc).
- `src/index.css`: estilos simples con variables y modo oscuro automático.
- `src/App.test.jsx`: 7 tests con Vitest + Testing Library, uno por acción. `src/setupTests.js` trae un `localStorage` en memoria, porque el de Node 26 no anda sin configuración extra.
- Comandos: `npm run dev`, `npm test`, `npm run build`.
- Git: repo local en `main` con 2 commits. El repo `todos` de GitHub lo crea él. Si no existe el remoto, `git remote add origin https://github.com/borkoloco/todos.git`.

## Además

Le sirve de práctica para live coding de entrevistas (CRUD en React). Si pide explicaciones, explicar paso a paso y en simple.

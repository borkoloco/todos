# Todos

Una lista de tareas simple: agregar, ver, editar, marcar como hecha y eliminar. Cada todo puede tener notas o detalles: tocando el todo se ven completas. Agregar, editar y borrar piden confirmación. Se puede filtrar por pendientes o hechas y borrar todas las hechas de una vez. Los todos se guardan en Postgres, a través de una API chica hecha con Express.

Hecha con React y Vite, en JavaScript.

## Cómo correrla

1. Copiá `.env.example` a `.env.local` y poné la URL de tu Postgres en `DATABASE_URL`.
2. Instalá, creá la tabla y levantá las dos partes (cada una en su terminal):

```bash
npm install
npm run db:setup   # crea la tabla todos, o la pone al día (se puede correr de nuevo sin problema)
npm run dev:api    # la API, en http://localhost:3001
npm run dev        # la app, en http://localhost:5173
```

Otros comandos:

```bash
npm test           # corre los tests del front y de la API
npm run build      # genera la versión para publicar, en dist/
```

## Archivos

- `src/useTodos.js`: la lógica de la lista. Habla con la API para agregar, editar, eliminar y borrar hechas.
- `src/App.jsx`: la pantalla y los filtros.
- `src/AddTodoForm.jsx`: el formulario para agregar.
- `src/TodoItem.jsx`: cada todo, con su modo ver y su modo editar (título y notas).
- `src/TodoDetail.jsx`: el modal con el detalle de un todo.
- `src/Modal.jsx`, `src/ConfirmDialog.jsx` y `src/useConfirm.jsx`: los modales y la confirmación.
- `src/App.test.jsx`: tests de la pantalla, con una API falsa (no usan la base).
- `server/app.test.js`: tests de la API, contra una base de prueba `todos_test` que se crea sola. Tus datos no se tocan.
- `server/app.js`: la API (rutas en `/api/todos`).
- `server/schema.sql`: la tabla de la base.

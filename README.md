# Todos

Una lista de tareas simple: agregar, ver, editar, marcar como hecha y eliminar. Los todos se guardan en el navegador (localStorage), así que siguen ahí después de recargar.

Hecha con React y Vite, en JavaScript.

## Cómo correrla

```bash
npm install
npm run dev      # abre en http://localhost:5173
npm test         # corre los tests
npm run build    # genera la versión para publicar, en dist/
```

## Archivos

- `src/App.jsx`: la lista, el formulario para agregar y las funciones para agregar, editar y eliminar.
- `src/TodoItem.jsx`: cada todo, con su modo ver y su modo editar.
- `src/App.test.jsx`: tests de cada acción.

import { useEffect, useState } from "react";
import TodoItem from "./TodoItem.jsx";

const STORAGE_KEY = "todos";

// Lee los todos guardados en el navegador. Si no hay o están rotos, empieza vacío.
function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [title, setTitle] = useState("");

  // Cada vez que cambia la lista, la guardo.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  function addTodo(e) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    setTodos([...todos, { id: crypto.randomUUID(), title: clean, done: false }]);
    setTitle("");
  }

  function updateTodo(id, changes) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, ...changes } : t)));
  }

  function deleteTodo(id) {
    setTodos(todos.filter((t) => t.id !== id));
  }

  const pending = todos.filter((t) => !t.done).length;

  return (
    <main className="app">
      <h1>Todos</h1>

      <form onSubmit={addTodo} className="add">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="¿Qué tenés que hacer?"
          aria-label="Nuevo todo"
        />
        <button type="submit">Agregar</button>
      </form>

      {todos.length === 0 ? (
        <p className="empty">No hay nada pendiente.</p>
      ) : (
        <>
          <ul className="list">
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onUpdate={updateTodo} onDelete={deleteTodo} />
            ))}
          </ul>
          <p className="count">
            {pending} {pending === 1 ? "pendiente" : "pendientes"} de {todos.length}
          </p>
        </>
      )}
    </main>
  );
}

import { useState } from "react";
import AddTodoForm from "./AddTodoForm.jsx";
import TodoItem from "./TodoItem.jsx";
import useTodos from "./useTodos.js";

// Cada filtro: el texto del botón y qué todos deja pasar.
const FILTERS = {
  todas: { label: "Todas", test: () => true },
  pendientes: { label: "Pendientes", test: (t) => !t.done },
  hechas: { label: "Hechas", test: (t) => t.done },
};

export default function App() {
  const { todos, loading, error, addTodo, updateTodo, deleteTodo, clearDone } = useTodos();
  const [filter, setFilter] = useState("todas");

  const visible = todos.filter(FILTERS[filter].test);
  const pending = todos.filter((t) => !t.done).length;
  const doneCount = todos.length - pending;

  return (
    <main className="app">
      <header>
        <h1>Todos</h1>
        <p className="subtitle">Lo que tenés que hacer, en un solo lugar.</p>
      </header>

      <section className="card">
        <AddTodoForm onAdd={addTodo} disabled={loading} />

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="empty">Cargando…</p>
        ) : todos.length === 0 ? (
          <p className="empty">No hay nada pendiente.</p>
        ) : (
          <>
            <nav className="filters" aria-label="Filtrar">
              {Object.entries(FILTERS).map(([key, { label }]) => (
                <button
                  key={key}
                  type="button"
                  className="filter"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </nav>

            {visible.length === 0 ? (
              <p className="empty">No hay todos en este filtro.</p>
            ) : (
              <ul className="list">
                {visible.map((todo) => (
                  <TodoItem key={todo.id} todo={todo} onUpdate={updateTodo} onDelete={deleteTodo} />
                ))}
              </ul>
            )}

            <footer className="footer">
              <span className="count">
                {pending} {pending === 1 ? "pendiente" : "pendientes"} de {todos.length}
              </span>
              {doneCount > 0 && (
                <button type="button" className="link" onClick={clearDone}>
                  Borrar hechas
                </button>
              )}
            </footer>
          </>
        )}
      </section>
    </main>
  );
}

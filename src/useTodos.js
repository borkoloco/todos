import { useEffect, useState } from "react";

const API = "/api/todos";

// Llama a la API y devuelve el JSON. Si la respuesta es un error, lo tira.
async function request(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: { "Content-Type": "application/json" },
    body: options.body && JSON.stringify(options.body),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "Error de la API");
  return res.status === 204 ? null : res.json();
}

// Toda la lógica de la lista (el CRUD) vive acá. Los componentes solo la usan.
// Primero espera la respuesta del servidor y después actualiza la pantalla.
export default function useTodos() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Al abrir la app, traigo los todos de la base.
  useEffect(() => {
    request("")
      .then(setTodos)
      .catch(() => setError("No se pudieron cargar los todos."))
      .finally(() => setLoading(false));
  }, []);

  // Corre una acción y, si falla, muestra el error en vez de romper la app.
  async function run(action) {
    try {
      setError(null);
      await action();
    } catch (e) {
      setError(e.message);
    }
  }

  function addTodo(title) {
    return run(async () => {
      const todo = await request("", { method: "POST", body: { title } });
      setTodos((prev) => [...prev, todo]);
    });
  }

  function updateTodo(id, changes) {
    return run(async () => {
      const todo = await request(`/${id}`, { method: "PATCH", body: changes });
      setTodos((prev) => prev.map((t) => (t.id === id ? todo : t)));
    });
  }

  function deleteTodo(id) {
    return run(async () => {
      await request(`/${id}`, { method: "DELETE" });
      setTodos((prev) => prev.filter((t) => t.id !== id));
    });
  }

  function clearDone() {
    return run(async () => {
      await request("/done", { method: "DELETE" });
      setTodos((prev) => prev.filter((t) => !t.done));
    });
  }

  return { todos, loading, error, addTodo, updateTodo, deleteTodo, clearDone };
}

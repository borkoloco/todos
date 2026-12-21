import { useState } from "react";

// El formulario para agregar. Maneja su propio texto y avisa con onAdd.
export default function AddTodoForm({ onAdd, disabled }) {
  const [title, setTitle] = useState("");

  function submit(e) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    onAdd(clean);
    setTitle("");
  }

  return (
    <form onSubmit={submit} className="add">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="¿Qué tenés que hacer?"
        aria-label="Nuevo todo"
        disabled={disabled}
      />
      <button type="submit" disabled={disabled}>
        Agregar
      </button>
    </form>
  );
}

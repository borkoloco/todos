import { useState } from "react";

// El formulario para agregar. Maneja su propio texto, pide confirmación y avisa con onAdd.
export default function AddTodoForm({ onAdd, confirm, disabled }) {
  const [title, setTitle] = useState("");

  async function submit(e) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    const ok = await confirm({ title: "¿Agregar este todo?", message: clean, confirmLabel: "Sí, agregar" });
    if (!ok) return; // Si cancela, el texto queda en el campo.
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

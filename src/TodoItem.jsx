import { useState } from "react";

// Un todo de la lista. Tiene dos modos: ver y editar.
export default function TodoItem({ todo, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  function save(e) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onUpdate(todo.id, { title: clean });
    setEditing(false);
  }

  function cancel() {
    setDraft(todo.title);
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="item">
        <form onSubmit={save} className="edit">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && cancel()}
            aria-label="Editar título"
            autoFocus
          />
          <button type="submit">Guardar</button>
          <button type="button" className="secondary" onClick={cancel}>
            Cancelar
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={todo.done ? "item done" : "item"}>
      <label>
        <input
          type="checkbox"
          checked={todo.done}
          onChange={() => onUpdate(todo.id, { done: !todo.done })}
        />
        <span>{todo.title}</span>
      </label>
      <div className="actions">
        <button type="button" className="secondary" onClick={() => setEditing(true)}>
          Editar
        </button>
        <button type="button" className="danger" onClick={() => onDelete(todo.id)}>
          Eliminar
        </button>
      </div>
    </li>
  );
}

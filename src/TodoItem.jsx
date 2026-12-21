import { useState } from "react";

// Un todo de la lista. Tiene dos modos: ver y editar.
export default function TodoItem({ todo, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const [notesDraft, setNotesDraft] = useState(todo.notes ?? "");

  function save(e) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onUpdate(todo.id, { title: clean, notes: notesDraft.trim() });
    setEditing(false);
  }

  // Esc cancela, tanto en el título como en las notas.
  function cancelOnEscape(e) {
    if (e.key === "Escape") cancel();
  }

  function cancel() {
    setDraft(todo.title);
    setNotesDraft(todo.notes ?? "");
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="item">
        <form onSubmit={save} className="edit">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={cancelOnEscape}
            aria-label="Editar título"
            autoFocus
          />
          <textarea
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            onKeyDown={cancelOnEscape}
            placeholder="Notas o detalles (opcional)"
            aria-label="Notas"
            rows={3}
          />
          <div className="actions">
            <button type="submit">Guardar</button>
            <button type="button" className="secondary" onClick={cancel}>
              Cancelar
            </button>
          </div>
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
        <div className="text">
          <span>{todo.title}</span>
          {todo.notes && <p className="notes">{todo.notes}</p>}
        </div>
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

import { useState } from "react";
import TodoDetail from "./TodoDetail.jsx";

// Un todo de la lista. Tiene dos modos: ver y editar.
export default function TodoItem({ todo, onUpdate, onDelete, confirm }) {
  const [editing, setEditing] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const [notesDraft, setNotesDraft] = useState(todo.notes ?? "");

  async function save(e) {
    e.preventDefault();
    const clean = draft.trim();
    const notes = notesDraft.trim();
    if (!clean) return;
    // Si no cambió nada, cierro sin preguntar.
    if (clean !== todo.title || notes !== (todo.notes ?? "")) {
      const ok = await confirm({ title: "¿Guardar los cambios?", message: clean, confirmLabel: "Sí, guardar" });
      if (!ok) return; // Si cancela, sigue editando.
      onUpdate(todo.id, { title: clean, notes });
    }
    setEditing(false);
  }

  async function remove() {
    const ok = await confirm({
      title: "¿Eliminar este todo?",
      message: `"${todo.title}" se borra y no se puede recuperar.`,
      confirmLabel: "Sí, eliminar",
      danger: true,
    });
    if (ok) onDelete(todo.id);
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
      {/* Solo la casilla marca como hecho. Tocar el texto abre el detalle. */}
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onUpdate(todo.id, { done: !todo.done })}
        aria-label={`Marcar "${todo.title}" como hecho`}
      />
      <button type="button" className="text" onClick={() => setShowDetail(true)} title="Ver detalle">
        <span className="title">{todo.title}</span>
        {todo.notes && <span className="notes">{todo.notes}</span>}
      </button>
      <div className="actions">
        <button type="button" className="secondary" onClick={() => setEditing(true)}>
          Editar
        </button>
        <button type="button" className="danger" onClick={remove}>
          Eliminar
        </button>
      </div>

      {showDetail && <TodoDetail todo={todo} onClose={() => setShowDetail(false)} />}
    </li>
  );
}

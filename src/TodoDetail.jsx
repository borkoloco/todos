import Modal from "./Modal.jsx";

// El modal con toda la info de un todo: título, estado y notas completas.
export default function TodoDetail({ todo, onClose }) {
  return (
    <Modal title={todo.title} onClose={onClose}>
      <p className={todo.done ? "status done" : "status"}>{todo.done ? "Hecho" : "Pendiente"}</p>

      <h3 className="detail-label">Notas</h3>
      {todo.notes ? <p className="detail-notes">{todo.notes}</p> : <p className="detail-empty">Sin notas.</p>}

      <div className="modal-actions">
        <button type="button" onClick={onClose} autoFocus>
          Cerrar
        </button>
      </div>
    </Modal>
  );
}

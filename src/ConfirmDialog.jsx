import Modal from "./Modal.jsx";

// El modal de confirmación: un título, un mensaje y dos botones.
export default function ConfirmDialog({ title, message, confirmLabel, danger, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      {message && <p>{message}</p>}
      <div className="modal-actions">
        {/* Si la acción borra algo, el foco arranca en Cancelar, para que Enter no borre sin querer. */}
        <button type="button" className="secondary" onClick={onCancel} autoFocus={danger}>
          Cancelar
        </button>
        <button type="button" className={danger ? "danger-solid" : undefined} onClick={onConfirm} autoFocus={!danger}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

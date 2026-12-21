import { useId } from "react";

// La base de todos los modales: fondo oscuro, caja centrada y título.
// Se cierra con Esc o haciendo clic afuera de la caja.
export default function Modal({ title, onClose, children }) {
  const titleId = useId();

  return (
    <div
      className="backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

import { useState } from "react";
import ConfirmDialog from "./ConfirmDialog.jsx";

// Hook para pedir confirmación desde cualquier componente:
//   if (await confirm({ title: "¿Eliminar?", confirmLabel: "Sí, eliminar" })) { ... }
// confirm devuelve una promesa que se resuelve en true (confirmó) o false (canceló).
// dialog es el modal para mostrar; hay que ponerlo en la pantalla una sola vez.
export default function useConfirm() {
  const [request, setRequest] = useState(null);

  function confirm(options) {
    return new Promise((resolve) => setRequest({ ...options, resolve }));
  }

  function close(result) {
    request.resolve(result);
    setRequest(null);
  }

  const dialog = request && (
    <ConfirmDialog {...request} onConfirm={() => close(true)} onCancel={() => close(false)} />
  );

  return [confirm, dialog];
}

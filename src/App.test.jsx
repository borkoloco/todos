import { render, screen, waitForElementToBeRemoved, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import App from "./App.jsx";

// Muestra la app y espera a que termine de cargar los todos.
async function renderApp() {
  const result = render(<App />);
  await waitForElementToBeRemoved(() => screen.queryByText("Cargando…"));
  return result;
}

// Toca un botón del modal de confirmación ("Sí, agregar", "Cancelar", etc.).
async function answerDialog(user, buttonName) {
  const dialog = screen.getByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: buttonName }));
}

// Escribe un todo, toca Agregar y confirma en el modal.
async function addTodo(user, title) {
  await user.type(screen.getByLabelText("Nuevo todo"), title);
  await user.click(screen.getByRole("button", { name: "Agregar" }));
  await answerDialog(user, "Sí, agregar");
}

test("agrega un todo y limpia el campo", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  expect(await screen.findByText("Comprar harina")).toBeInTheDocument();
  expect(screen.getByLabelText("Nuevo todo")).toHaveValue("");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("no agrega un todo vacío (ni pregunta)", async () => {
  const user = userEvent.setup();
  await renderApp();
  await user.type(screen.getByLabelText("Nuevo todo"), "   ");
  await user.click(screen.getByRole("button", { name: "Agregar" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByText("No hay nada pendiente.")).toBeInTheDocument();
});

test("el modal de agregar muestra el título, y cancelar deja el texto en el campo", async () => {
  const user = userEvent.setup();
  await renderApp();
  await user.type(screen.getByLabelText("Nuevo todo"), "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Agregar" }));
  const dialog = screen.getByRole("dialog", { name: "¿Agregar este todo?" });
  expect(dialog).toHaveTextContent("Comprar harina");
  await answerDialog(user, "Cancelar");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByText("No hay nada pendiente.")).toBeInTheDocument();
  expect(screen.getByLabelText("Nuevo todo")).toHaveValue("Comprar harina");
});

test("Esc y clic afuera cierran el modal sin hacer nada", async () => {
  const user = userEvent.setup();
  await renderApp();
  await user.type(screen.getByLabelText("Nuevo todo"), "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Agregar" }));
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Agregar" }));
  await user.click(document.querySelector(".backdrop"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByText("No hay nada pendiente.")).toBeInTheDocument();
});

test("edita el título", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Editar" }));
  const input = screen.getByLabelText("Editar título");
  await user.clear(input);
  await user.type(input, "Comprar manteca");
  await user.click(screen.getByRole("button", { name: "Guardar" }));
  await answerDialog(user, "Sí, guardar");
  expect(await screen.findByText("Comprar manteca")).toBeInTheDocument();
  expect(screen.queryByText("Comprar harina")).not.toBeInTheDocument();
});

test("cancelar el modal de guardar sigue editando, con lo que escribiste", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.type(screen.getByLabelText("Editar título"), " extra");
  await user.click(screen.getByRole("button", { name: "Guardar" }));
  await answerDialog(user, "Cancelar");
  expect(screen.getByLabelText("Editar título")).toHaveValue("Comprar harina extra");
});

test("guardar sin cambios no pregunta", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.click(screen.getByRole("button", { name: "Guardar" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByText("Comprar harina")).toBeInTheDocument();
});

test("cancelar la edición deja el título como estaba", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.type(screen.getByLabelText("Editar título"), " extra");
  await user.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(await screen.findByText("Comprar harina")).toBeInTheDocument();
});

test("elimina un todo después de confirmar", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Eliminar" }));
  expect(screen.getByRole("dialog", { name: "¿Eliminar este todo?" })).toHaveTextContent("Comprar harina");
  await answerDialog(user, "Sí, eliminar");
  expect(screen.queryByText("Comprar harina")).not.toBeInTheDocument();
});

test("cancelar el modal de eliminar no borra nada", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Eliminar" }));
  // En los modales que borran, el foco arranca en Cancelar: Enter no borra sin querer.
  expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" })).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByText("Comprar harina")).toBeInTheDocument();
});

test("marca como hecho y actualiza el contador (sin modal)", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Uno");
  await addTodo(user, "Dos");
  expect(await screen.findByText("2 pendientes de 2")).toBeInTheDocument();
  await user.click(screen.getAllByRole("checkbox")[0]);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(await screen.findByText("1 pendiente de 2")).toBeInTheDocument();
});

test("los todos siguen ahí después de recargar (vienen de la API)", async () => {
  const user = userEvent.setup();
  const { unmount } = await renderApp();
  await addTodo(user, "Comprar harina");
  await screen.findByText("Comprar harina");
  unmount();
  await renderApp();
  expect(await screen.findByText("Comprar harina")).toBeInTheDocument();
});

test("filtra por pendientes y hechas", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Uno");
  await addTodo(user, "Dos");
  await user.click(screen.getAllByRole("checkbox")[0]);

  await user.click(screen.getByRole("button", { name: "Pendientes" }));
  expect(screen.queryByText("Uno")).not.toBeInTheDocument();
  expect(screen.getByText("Dos")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Hechas" }));
  expect(screen.getByText("Uno")).toBeInTheDocument();
  expect(screen.queryByText("Dos")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Todas" }));
  expect(screen.getByText("Uno")).toBeInTheDocument();
  expect(screen.getByText("Dos")).toBeInTheDocument();
});

test("borra solo las hechas, después de confirmar", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Uno");
  await addTodo(user, "Dos");
  expect(screen.queryByRole("button", { name: "Borrar hechas" })).not.toBeInTheDocument();
  await user.click(screen.getAllByRole("checkbox")[0]);
  await user.click(screen.getByRole("button", { name: "Borrar hechas" }));
  expect(screen.getByRole("dialog", { name: "¿Borrar las hechas?" })).toHaveTextContent("Se borra 1 todo hecho");

  await answerDialog(user, "Cancelar");
  expect(screen.getByText("Uno")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Borrar hechas" }));
  await answerDialog(user, "Sí, borrar");
  expect(screen.queryByText("Uno")).not.toBeInTheDocument();
  expect(screen.getByText("Dos")).toBeInTheDocument();
});

test("muestra un error si la API falla", async () => {
  const user = userEvent.setup();
  await renderApp();
  fetch.mockResolvedValueOnce(new Response(JSON.stringify({ error: "Se cayó la base" }), { status: 500 }));
  await addTodo(user, "Comprar harina");
  expect(await screen.findByRole("alert")).toHaveTextContent("Se cayó la base");
  expect(screen.queryByText("Comprar harina")).not.toBeInTheDocument();
});

test("avisa si no puede cargar los todos", async () => {
  fetch.mockRejectedValueOnce(new Error("sin red"));
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent("No se pudieron cargar los todos.");
});

test("agrega notas a un todo y se ven debajo del título", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.type(screen.getByLabelText("Notas"), "La 0000, dos paquetes");
  await user.click(screen.getByRole("button", { name: "Guardar" }));
  await answerDialog(user, "Sí, guardar");
  expect(await screen.findByText("La 0000, dos paquetes")).toBeInTheDocument();
  expect(screen.getByText("Comprar harina")).toBeInTheDocument();
});

test("cancelar la edición no cambia las notas", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.type(screen.getByLabelText("Notas"), "Dos paquetes");
  await user.keyboard("{Escape}");
  expect(screen.queryByText("Dos paquetes")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Editar" }));
  expect(screen.getByLabelText("Notas")).toHaveValue("");
});

test("tocar el texto abre el detalle y no marca como hecho", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(await screen.findByRole("button", { name: "Comprar harina" }));
  const detail = screen.getByRole("dialog", { name: "Comprar harina" });
  expect(detail).toHaveTextContent("Pendiente");
  expect(detail).toHaveTextContent("Sin notas.");
  expect(screen.getByRole("checkbox")).not.toBeChecked();
  await user.click(within(detail).getByRole("button", { name: "Cerrar" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("el detalle muestra las notas completas, con sus saltos de línea", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.type(screen.getByLabelText("Notas"), "La 0000{Enter}Dos paquetes");
  await user.click(screen.getByRole("button", { name: "Guardar" }));
  await answerDialog(user, "Sí, guardar");
  await user.click(await screen.findByRole("button", { name: /Comprar harina/ }));
  const notes = within(screen.getByRole("dialog")).getByText(/La 0000/);
  expect(notes.textContent).toBe("La 0000\nDos paquetes");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("solo la casilla marca como hecho, y el detalle lo muestra", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(await screen.findByRole("checkbox", { name: 'Marcar "Comprar harina" como hecho' }));
  expect(await screen.findByRole("checkbox")).toBeChecked();
  await user.click(screen.getByRole("button", { name: "Comprar harina" }));
  expect(screen.getByRole("dialog")).toHaveTextContent("Hecho");
});

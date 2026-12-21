import { render, screen, waitForElementToBeRemoved } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import App from "./App.jsx";

// Muestra la app y espera a que termine de cargar los todos.
async function renderApp() {
  const result = render(<App />);
  await waitForElementToBeRemoved(() => screen.queryByText("Cargando…"));
  return result;
}

async function addTodo(user, title) {
  await user.type(screen.getByLabelText("Nuevo todo"), title);
  await user.click(screen.getByRole("button", { name: "Agregar" }));
}

test("agrega un todo y limpia el campo", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  expect(await screen.findByText("Comprar harina")).toBeInTheDocument();
  expect(screen.getByLabelText("Nuevo todo")).toHaveValue("");
});

test("no agrega un todo vacío", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "   ");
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
  expect(screen.getByText("Comprar manteca")).toBeInTheDocument();
  expect(screen.queryByText("Comprar harina")).not.toBeInTheDocument();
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

test("elimina un todo", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Eliminar" }));
  expect(screen.queryByText("Comprar harina")).not.toBeInTheDocument();
});

test("marca como hecho y actualiza el contador", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Uno");
  await addTodo(user, "Dos");
  expect(screen.getByText("2 pendientes de 2")).toBeInTheDocument();
  await user.click(screen.getAllByRole("checkbox")[0]);
  expect(screen.getByText("1 pendiente de 2")).toBeInTheDocument();
});

test("los todos siguen ahí después de recargar (vienen de la API)", async () => {
  const user = userEvent.setup();
  const { unmount } = await renderApp();
  await addTodo(user, "Comprar harina");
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

test("borra solo las hechas", async () => {
  const user = userEvent.setup();
  await renderApp();
  await addTodo(user, "Uno");
  await addTodo(user, "Dos");
  expect(screen.queryByRole("button", { name: "Borrar hechas" })).not.toBeInTheDocument();
  await user.click(screen.getAllByRole("checkbox")[0]);
  await user.click(screen.getByRole("button", { name: "Borrar hechas" }));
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

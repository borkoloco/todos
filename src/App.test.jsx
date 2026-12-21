import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import App from "./App.jsx";

beforeEach(() => localStorage.clear());

async function addTodo(user, title) {
  await user.type(screen.getByLabelText("Nuevo todo"), title);
  await user.click(screen.getByRole("button", { name: "Agregar" }));
}

test("agrega un todo y limpia el campo", async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTodo(user, "Comprar harina");
  expect(screen.getByText("Comprar harina")).toBeInTheDocument();
  expect(screen.getByLabelText("Nuevo todo")).toHaveValue("");
});

test("no agrega un todo vacío", async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTodo(user, "   ");
  expect(screen.getByText("No hay nada pendiente.")).toBeInTheDocument();
});

test("edita el título", async () => {
  const user = userEvent.setup();
  render(<App />);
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
  render(<App />);
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.type(screen.getByLabelText("Editar título"), " extra");
  await user.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(screen.getByText("Comprar harina")).toBeInTheDocument();
});

test("elimina un todo", async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTodo(user, "Comprar harina");
  await user.click(screen.getByRole("button", { name: "Eliminar" }));
  expect(screen.queryByText("Comprar harina")).not.toBeInTheDocument();
});

test("marca como hecho y actualiza el contador", async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTodo(user, "Uno");
  await addTodo(user, "Dos");
  expect(screen.getByText("2 pendientes de 2")).toBeInTheDocument();
  await user.click(screen.getAllByRole("checkbox")[0]);
  expect(screen.getByText("1 pendiente de 2")).toBeInTheDocument();
});

test("los todos siguen ahí después de recargar", async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await addTodo(user, "Comprar harina");
  unmount();
  render(<App />);
  expect(screen.getByText("Comprar harina")).toBeInTheDocument();
});

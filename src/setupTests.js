import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// En los tests no hay servidor ni base: usamos una API falsa en memoria
// que responde igual que server/app.js.
let todos = [];

function reply(status, body) {
  return Promise.resolve(new Response(body === undefined ? null : JSON.stringify(body), { status }));
}

function fakeFetch(url, { method = "GET", body } = {}) {
  const data = body ? JSON.parse(body) : {};
  const id = url.split("/api/todos/")[1];

  if (method === "GET") return reply(200, todos);
  if (method === "POST") {
    const title = data.title?.trim();
    if (!title) return reply(400, { error: "El título no puede estar vacío." });
    const todo = { id: crypto.randomUUID(), title, done: false, notes: data.notes?.trim() ?? "" };
    todos.push(todo);
    return reply(201, todo);
  }
  if (method === "DELETE" && id === "done") {
    todos = todos.filter((t) => !t.done);
    return reply(204);
  }
  const todo = todos.find((t) => t.id === id);
  if (!todo) return reply(404, { error: "No existe ese todo." });
  if (method === "PATCH") {
    Object.assign(todo, data);
    return reply(200, todo);
  }
  todos = todos.filter((t) => t.id !== id);
  return reply(204);
}

beforeEach(() => {
  todos = [];
  vi.stubGlobal("fetch", vi.fn(fakeFetch));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

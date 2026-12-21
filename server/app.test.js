// @vitest-environment node
// Tests de la API contra una base de prueba real (todos_test), nunca contra la tuya.
import { readFile } from "node:fs/promises";
import pg from "pg";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest";

// Lee .env.local si existe (en otra máquina o en CI puede no estar).
try {
  process.loadEnvFile(".env.local");
} catch {
  // sin .env.local: se usan las variables que ya haya
}

// La base de prueba: TEST_DATABASE_URL, o la misma de DATABASE_URL con la base todos_test.
function testDatabaseUrl() {
  if (process.env.TEST_DATABASE_URL) return process.env.TEST_DATABASE_URL;
  if (!process.env.DATABASE_URL) return null;
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = "/todos_test";
  return url.toString();
}

const TEST_URL = testDatabaseUrl();
const TEST_DB = TEST_URL && new URL(TEST_URL).pathname.slice(1);

// Sin base configurada, estos tests se saltean en vez de fallar.
describe.skipIf(!TEST_URL)("API /api/todos", () => {
  let app;
  let pool;

  beforeAll(async () => {
    // Seguro: nunca borrar datos de una base que no sea de prueba.
    if (!TEST_DB.endsWith("_test")) throw new Error(`La base de tests tiene que terminar en _test (es ${TEST_DB}).`);

    // Crear la base de prueba si no existe (conectándose a la base "postgres").
    const adminUrl = new URL(TEST_URL);
    adminUrl.pathname = "/postgres";
    const admin = new pg.Client({ connectionString: adminUrl.toString() });
    await admin.connect();
    const { rowCount } = await admin.query("select 1 from pg_database where datname = $1", [TEST_DB]);
    if (rowCount === 0) await admin.query(`create database "${TEST_DB}"`);
    await admin.end();

    // La app lee DATABASE_URL al importarse: la apunto a la base de prueba antes de importarla.
    process.env.DATABASE_URL = TEST_URL;
    ({ app } = await import("./app.js"));
    ({ pool } = await import("./db.js"));
    await pool.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
  });

  // Cada test empieza con la tabla vacía.
  beforeEach(() => pool.query("truncate todos"));

  afterAll(() => pool?.end());

  // Atajo para crear un todo y devolverlo.
  async function create(title) {
    const res = await request(app).post("/api/todos").send({ title });
    return res.body;
  }

  test("GET devuelve la lista vacía", async () => {
    const res = await request(app).get("/api/todos");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("POST crea un todo con el título limpio", async () => {
    const res = await request(app).post("/api/todos").send({ title: "  Comprar harina  " });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(String), title: "Comprar harina", done: false, notes: "" });
  });

  test("POST rechaza un título vacío o que falta", async () => {
    for (const body of [{ title: "   " }, { title: 42 }, {}]) {
      const res = await request(app).post("/api/todos").send(body);
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("El título no puede estar vacío.");
    }
  });

  test("GET devuelve los todos en el orden en que se crearon", async () => {
    await create("Uno");
    await create("Dos");
    const res = await request(app).get("/api/todos");
    expect(res.body.map((t) => t.title)).toEqual(["Uno", "Dos"]);
  });

  test("PATCH edita el título sin tocar done", async () => {
    const todo = await create("Comprar harina");
    const res = await request(app).patch(`/api/todos/${todo.id}`).send({ title: "Comprar manteca" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: todo.id, title: "Comprar manteca", done: false, notes: "" });
  });

  test("PATCH marca como hecho sin tocar el título", async () => {
    const todo = await create("Comprar harina");
    const res = await request(app).patch(`/api/todos/${todo.id}`).send({ done: true });
    expect(res.body).toEqual({ id: todo.id, title: "Comprar harina", done: true, notes: "" });
  });

  test("PATCH rechaza datos inválidos", async () => {
    const todo = await create("Comprar harina");
    const vacio = await request(app).patch(`/api/todos/${todo.id}`).send({ title: "" });
    expect(vacio.status).toBe(400);
    const doneRaro = await request(app).patch(`/api/todos/${todo.id}`).send({ done: "si" });
    expect(doneRaro.status).toBe(400);
  });

  test("POST guarda las notas si vienen", async () => {
    const res = await request(app).post("/api/todos").send({ title: "Comprar harina", notes: "  Dos paquetes  " });
    expect(res.status).toBe(201);
    expect(res.body.notes).toBe("Dos paquetes");
  });

  test("PATCH cambia las notas, y unas notas vacías las borran", async () => {
    const todo = await create("Comprar harina");
    const conNotas = await request(app).patch(`/api/todos/${todo.id}`).send({ notes: "Dos paquetes" });
    expect(conNotas.body).toEqual({ id: todo.id, title: "Comprar harina", done: false, notes: "Dos paquetes" });
    // Marcar como hecho no borra las notas.
    const hecho = await request(app).patch(`/api/todos/${todo.id}`).send({ done: true });
    expect(hecho.body.notes).toBe("Dos paquetes");
    const sinNotas = await request(app).patch(`/api/todos/${todo.id}`).send({ notes: "" });
    expect(sinNotas.body.notes).toBe("");
  });

  test("rechaza notas que no son texto", async () => {
    const post = await request(app).post("/api/todos").send({ title: "Comprar harina", notes: 42 });
    expect(post.status).toBe(400);
    const todo = await create("Comprar harina");
    const patch = await request(app).patch(`/api/todos/${todo.id}`).send({ notes: null });
    expect(patch.status).toBe(400);
    expect(patch.body.error).toBe("Las notas tienen que ser texto.");
  });

  test("DELETE elimina un todo", async () => {
    const todo = await create("Comprar harina");
    const res = await request(app).delete(`/api/todos/${todo.id}`);
    expect(res.status).toBe(204);
    expect((await request(app).get("/api/todos")).body).toEqual([]);
  });

  test("DELETE /done borra solo los hechos", async () => {
    const uno = await create("Uno");
    await create("Dos");
    await request(app).patch(`/api/todos/${uno.id}`).send({ done: true });
    const res = await request(app).delete("/api/todos/done");
    expect(res.status).toBe(204);
    expect((await request(app).get("/api/todos")).body.map((t) => t.title)).toEqual(["Dos"]);
  });

  test("devuelve 404 si el todo no existe o el id no es válido", async () => {
    const todo = await create("Comprar harina");
    await request(app).delete(`/api/todos/${todo.id}`);
    for (const id of [todo.id, "abc"]) {
      expect((await request(app).patch(`/api/todos/${id}`).send({ done: true })).status).toBe(404);
      expect((await request(app).delete(`/api/todos/${id}`)).status).toBe(404);
    }
  });
});

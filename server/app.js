import express from "express";
import { pool } from "./db.js";

// Las columnas que devolvemos al front.
const COLUMNS = "id, title, done";

// Devuelve el título limpio, o null si no sirve.
function cleanTitle(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export const app = express();
app.use(express.json());

// Ver todos, del más viejo al más nuevo.
app.get("/api/todos", async (req, res) => {
  const { rows } = await pool.query(`select ${COLUMNS} from todos order by created_at, id`);
  res.json(rows);
});

// Agregar uno.
app.post("/api/todos", async (req, res) => {
  const title = cleanTitle(req.body?.title);
  if (!title) return res.status(400).json({ error: "El título no puede estar vacío." });

  const { rows } = await pool.query(
    `insert into todos (title) values ($1) returning ${COLUMNS}`,
    [title],
  );
  res.status(201).json(rows[0]);
});

// Editar el título o marcar como hecho. Se manda solo lo que cambia.
app.patch("/api/todos/:id", async (req, res) => {
  const { title, done } = req.body ?? {};
  const newTitle = title === undefined ? null : cleanTitle(title);
  if (title !== undefined && !newTitle) {
    return res.status(400).json({ error: "El título no puede estar vacío." });
  }
  if (done !== undefined && typeof done !== "boolean") {
    return res.status(400).json({ error: "done tiene que ser true o false." });
  }

  // coalesce: si el valor nuevo es null, deja el que estaba.
  const { rows } = await pool.query(
    `update todos set title = coalesce($2, title), done = coalesce($3, done)
     where id = $1 returning ${COLUMNS}`,
    [req.params.id, newTitle, done ?? null],
  );
  if (rows.length === 0) return res.status(404).json({ error: "No existe ese todo." });
  res.json(rows[0]);
});

// Borrar todos los hechos. Va antes de /:id para que "done" no se tome como id.
app.delete("/api/todos/done", async (req, res) => {
  await pool.query("delete from todos where done");
  res.status(204).end();
});

// Eliminar uno.
app.delete("/api/todos/:id", async (req, res) => {
  const { rowCount } = await pool.query("delete from todos where id = $1", [req.params.id]);
  if (rowCount === 0) return res.status(404).json({ error: "No existe ese todo." });
  res.status(204).end();
});

// Cualquier error que no esperábamos (por ejemplo, un id que no es un uuid).
// Express lo reconoce como manejador de errores porque recibe 4 parámetros.
app.use((err, req, res, _next) => {
  if (err.code === "22P02") return res.status(404).json({ error: "No existe ese todo." });
  console.error(err);
  res.status(500).json({ error: "Algo salió mal en el servidor." });
});

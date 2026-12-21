// Crea la tabla. Correr con: npm run db:setup
import { readFile } from "node:fs/promises";
import { pool } from "./db.js";

const sql = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
await pool.query(sql);
console.log("Tabla todos lista.");
await pool.end();

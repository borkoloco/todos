import pg from "pg";

// Un pool reutiliza conexiones en vez de abrir una por cada pedido.
// La URL sale de DATABASE_URL: la base local en desarrollo, Neon en producción.
// Para Neon la URL trae ?sslmode=require, y pg activa SSL solo.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

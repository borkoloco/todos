// Arranca la API en local. Correr con: npm run dev:api
import { app } from "./app.js";

const port = process.env.PORT ?? 3001;
app.listen(port, () => console.log(`API en http://localhost:${port}`));

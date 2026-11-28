// Entrada para vercel.
// Vercel convierte este archivo en una función que responde a /api/...
// Solo exporta la misma app de express que usamos en el computador.
import app from "../server/src/app.js";

export default app;

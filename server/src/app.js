// Aquí se crea la aplicación de express con sus rutas.
// Está separada de index.js para usarla en el computador (index.js) y en vercel (api/index.js).
import express from "express";
import { generarMapa, TERRENOS } from "./terreno.js";
import { dijkstra, aEstrella, aEstrellaPonderado } from "./algoritmos/busqueda.js";

const app = express();

// Permite leer el cuerpo de las peticiones cuando viene en json
app.use(express.json({ limit: "200kb" }));

// Función de ayuda para no repetir el try/catch en cada ruta.
// Si algo sale mal responde con error 400 y un mensaje que explica qué pasó.
function responder(funcion) {
  return (req, res) => {
    try {
      res.json(funcion(req));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  };
}

// Revisa que el mapa que manda la página tenga sentido antes de calcular nada
function validarMapa({ mapa, origen, destino }) {
  if (!mapa || !Array.isArray(mapa.celdas)) throw new Error("Falta el mapa.");
  const { ancho, alto, celdas } = mapa;
  if (!(ancho > 0 && ancho <= 80 && alto > 0 && alto <= 60)) throw new Error("El mapa debe medir como máximo 80 x 60 casillas.");
  if (celdas.length !== ancho * alto) throw new Error("El número de casillas no coincide con el tamaño del mapa.");
  if (!celdas.every(tipo => tipo in TERRENOS)) throw new Error("El mapa tiene un tipo de terreno desconocido.");
  for (const [nombre, celda] of [["origen", origen], ["destino", destino]]) {
    if (!Number.isInteger(celda) || celda < 0 || celda >= celdas.length) throw new Error(`El ${nombre} está fuera del mapa.`);
    if (TERRENOS[celdas[celda]].costo === null) throw new Error(`El ${nombre} está sobre agua o montaña.`);
  }
}

// Genera un terreno nuevo. Ejemplo: /api/mapa?semilla=4
app.get("/api/mapa", responder(req => {
  const semilla = Number(req.query.semilla) || 1;
  return { ...generarMapa(semilla, 40, 28), terrenos: TERRENOS };
}));

// Calcula la ruta con los tres algoritmos. Recibe { mapa, origen, destino, peso }
app.post("/api/rutas", responder(req => {
  validarMapa(req.body);
  const { mapa, origen, destino } = req.body;
  const peso = Math.min(10, Math.max(1, Number(req.body.peso) || 2));
  return {
    dijkstra: dijkstra(mapa, origen, destino),
    aestrella: aEstrella(mapa, origen, destino),
    ponderado: aEstrellaPonderado(mapa, origen, destino, peso),
  };
}));

export default app;

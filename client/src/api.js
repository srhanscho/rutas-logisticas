// Funciones para hablar con el servidor.
// Gracias al proxy de vite, /api se manda a http://localhost:3003

// Hace la petición y, si el servidor responde con error, lanza ese mensaje para mostrarlo en pantalla
async function pedir(url, opciones) {
  const respuesta = await fetch(url, opciones);
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error);
  return datos;
}

// Pide un terreno nuevo generado con una semilla
export function obtenerMapa(semilla) {
  return pedir(`/api/mapa?semilla=${semilla}`);
}

// Calcula la ruta con los tres algoritmos
export function calcularRutas(mapa, origen, destino, peso) {
  return pedir("/api/rutas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mapa: { ancho: mapa.ancho, alto: mapa.alto, celdas: mapa.celdas }, origen, destino, peso }),
  });
}

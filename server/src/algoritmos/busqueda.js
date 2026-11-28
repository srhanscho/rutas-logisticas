// Dijkstra y A* para encontrar la ruta más barata entre dos casillas del mapa.
//
// Los tres funcionan casi igual: van revisando casillas desde el origen,
// siempre escogiendo la que tenga el menor "puntaje", hasta llegar al destino.
// La única diferencia está en ese puntaje:
//   Dijkstra:  puntaje = costo acumulado desde el origen
//   A*:        puntaje = costo acumulado + estimación de lo que falta para llegar (heurística)
// Con la heurística, A* se dirige hacia el destino y revisa muchas menos casillas,
// pero encuentra una ruta igual de barata.
// También hay un A* ponderado, que multiplica la heurística por un peso mayor que 1:
// corre todavía más directo al destino, pero ya no garantiza la ruta más barata (es una solución aproximada).
import { ColaPrioridad } from "../colaPrioridad.js";
import { TERRENOS, vecinas } from "../terreno.js";

// Distancia manhattan: cuántas casillas hay en horizontal más cuántas en vertical.
// Se multiplica por el costo más barato (la carretera, que cuesta 1), así nunca exagera lo que falta.
// Una heurística que nunca exagera se llama "admisible" y es lo que garantiza que A* encuentre la mejor ruta.
function distanciaManhattan(mapa, a, b) {
  const filaA = Math.floor(a / mapa.ancho);
  const colA = a % mapa.ancho;
  const filaB = Math.floor(b / mapa.ancho);
  const colB = b % mapa.ancho;
  return Math.abs(filaA - filaB) + Math.abs(colA - colB);
}

// peso = 0 es dijkstra, peso = 1 es a* normal, peso > 1 es a* ponderado
function buscar(mapa, origen, destino, peso, nombre) {
  const inicio = performance.now();
  const costoHasta = new Map([[origen, 0]]); // Costo más barato conocido para llegar a cada casilla
  const vieneDe = new Map(); // Desde qué casilla llegamos a cada una, para reconstruir la ruta
  const cerradas = new Set(); // Casillas ya revisadas
  const visitados = []; // Orden en que se revisaron, para la animación
  const cola = new ColaPrioridad();
  cola.agregar(origen, 0);

  while (!cola.estaVacia()) {
    const actual = cola.sacar();
    if (cerradas.has(actual)) continue; // Ya la revisamos con un costo mejor
    cerradas.add(actual);
    visitados.push(actual);

    // Llegamos. En dijkstra y a* normal, la primera vez que sale el destino es por el camino más barato
    if (actual === destino) break;

    for (const vecina of vecinas(mapa, actual)) {
      const nuevoCosto = costoHasta.get(actual) + TERRENOS[mapa.celdas[vecina]].costo;
      // Si encontramos un camino más barato a la vecina, lo guardamos y la ponemos en la cola
      if (!costoHasta.has(vecina) || nuevoCosto < costoHasta.get(vecina)) {
        costoHasta.set(vecina, nuevoCosto);
        vieneDe.set(vecina, actual);
        const puntaje = nuevoCosto + peso * distanciaManhattan(mapa, vecina, destino);
        cola.agregar(vecina, puntaje);
      }
    }
  }

  // Reconstruimos la ruta caminando hacia atrás desde el destino
  let ruta = null;
  if (cerradas.has(destino)) {
    ruta = [destino];
    while (ruta[0] !== origen) ruta.unshift(vieneDe.get(ruta[0]));
  }

  return {
    algoritmo: nombre,
    ruta,
    costo: ruta ? costoHasta.get(destino) : null,
    visitados,
    tiempoMs: Number((performance.now() - inicio).toFixed(2)),
  };
}

export function dijkstra(mapa, origen, destino) {
  return buscar(mapa, origen, destino, 0, "dijkstra");
}

export function aEstrella(mapa, origen, destino) {
  return buscar(mapa, origen, destino, 1, "aestrella");
}

export function aEstrellaPonderado(mapa, origen, destino, peso = 2) {
  return buscar(mapa, origen, destino, peso, "ponderado");
}

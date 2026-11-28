// Pruebas del terreno, la cola de prioridad y los algoritmos de rutas. Se corren con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { ColaPrioridad } from "../src/colaPrioridad.js";
import { generarMapa, TERRENOS } from "../src/terreno.js";
import { dijkstra, aEstrella, aEstrellaPonderado } from "../src/algoritmos/busqueda.js";

// Arma un mapa a mano a partir de letras: c = carretera, l = llano, p = pantano, a = agua
function mapaDesdeTexto(filas) {
  const letras = { c: "carretera", l: "llano", p: "pantano", a: "agua" };
  return { ancho: filas[0].length, alto: filas.length, celdas: filas.join("").split("").map(l => letras[l]) };
}

// Suma el costo de entrar a cada celda de la ruta (menos la de salida)
function costoDeRuta(mapa, ruta) {
  return ruta.slice(1).reduce((total, celda) => total + TERRENOS[mapa.celdas[celda]].costo, 0);
}

test("La cola de prioridad siempre saca el elemento con menor prioridad", () => {
  const cola = new ColaPrioridad();
  [5, 1, 4, 2, 3].forEach(n => cola.agregar(`n${n}`, n));
  const salida = [];
  while (!cola.estaVacia()) salida.push(cola.sacar());
  assert.deepEqual(salida, ["n1", "n2", "n3", "n4", "n5"]);
});

test("El mapa generado tiene el tamaño pedido y solo terrenos conocidos", () => {
  const mapa = generarMapa(7, 30, 20);
  assert.equal(mapa.celdas.length, 600);
  assert.ok(mapa.celdas.every(t => t in TERRENOS));
});

test("La misma semilla genera el mismo mapa", () => {
  assert.deepEqual(generarMapa(3, 20, 15), generarMapa(3, 20, 15));
});

test("El mapa sugerido tiene origen y destino transitables y conectados", () => {
  const mapa = generarMapa(9, 40, 28);
  assert.ok(TERRENOS[mapa.celdas[mapa.origen]].costo !== null);
  assert.ok(TERRENOS[mapa.celdas[mapa.destino]].costo !== null);
  assert.ok(dijkstra(mapa, mapa.origen, mapa.destino).ruta, "debe existir una ruta");
});

test("Dijkstra prefiere dar la vuelta por carretera antes que cruzar el pantano", () => {
  const mapa = mapaDesdeTexto([
    "ccccc",
    "cpppc",
    "cpppc",
  ]);
  // Ir de la esquina (2,0) a la (2,4) por el pantano cuesta más que subir por la carretera
  const resultado = dijkstra(mapa, 10, 14);
  assert.equal(resultado.costo, costoDeRuta(mapa, resultado.ruta));
  assert.ok(resultado.ruta.every(c => mapa.celdas[c] === "carretera"), "la ruta debe ir solo por carretera");
});

test("Si el destino está encerrado por agua no hay ruta", () => {
  const mapa = mapaDesdeTexto([
    "llall",
    "llaaa",
  ]);
  const resultado = aEstrella(mapa, 0, 4);
  assert.equal(resultado.ruta, null);
  assert.equal(resultado.costo, null);
});

test("A* y Dijkstra encuentran rutas del mismo costo, y A* explora menos o igual", () => {
  for (const semilla of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const mapa = generarMapa(semilla, 40, 28);
    const d = dijkstra(mapa, mapa.origen, mapa.destino);
    const a = aEstrella(mapa, mapa.origen, mapa.destino);
    assert.equal(a.costo, d.costo, `semilla ${semilla}: los costos deben ser iguales`);
    assert.ok(a.visitados.length <= d.visitados.length, `semilla ${semilla}: A* exploró más`);
    assert.equal(costoDeRuta(mapa, a.ruta), a.costo);
  }
});

test("La ruta empieza en el origen, termina en el destino y avanza de a una casilla", () => {
  const mapa = generarMapa(4, 40, 28);
  const { ruta } = aEstrella(mapa, mapa.origen, mapa.destino);
  assert.equal(ruta[0], mapa.origen);
  assert.equal(ruta[ruta.length - 1], mapa.destino);
  for (let i = 1; i < ruta.length; i++) {
    const [f1, c1] = [Math.floor(ruta[i - 1] / mapa.ancho), ruta[i - 1] % mapa.ancho];
    const [f2, c2] = [Math.floor(ruta[i] / mapa.ancho), ruta[i] % mapa.ancho];
    assert.equal(Math.abs(f1 - f2) + Math.abs(c1 - c2), 1);
  }
});

test("A* ponderado explora menos que A*, pero su ruta puede costar más (nunca menos que el óptimo)", () => {
  let exploroMenos = 0;
  for (const semilla of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const mapa = generarMapa(semilla, 40, 28);
    const optimo = dijkstra(mapa, mapa.origen, mapa.destino);
    const ponderado = aEstrellaPonderado(mapa, mapa.origen, mapa.destino);
    assert.ok(ponderado.costo >= optimo.costo);
    if (ponderado.visitados.length < aEstrella(mapa, mapa.origen, mapa.destino).visitados.length) exploroMenos++;
  }
  assert.ok(exploroMenos >= 6, `solo exploró menos en ${exploroMenos} de 8 mapas`);
});

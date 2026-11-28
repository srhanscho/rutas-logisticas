// Genera el terreno donde se planifican las rutas.
// El mapa es una cuadrícula y cada casilla tiene un tipo de terreno con un costo de paso:
// moverse por carretera es rápido y por pantano es lento. El agua y las montañas no se pueden cruzar.
import { crearAleatorio } from "./aleatorio.js";

// Costo de entrar a cada tipo de casilla (null quiere decir que no se puede pasar)
export const TERRENOS = {
  carretera: { costo: 1 },
  llano: { costo: 2 },
  bosque: { costo: 4 },
  pantano: { costo: 6 },
  agua: { costo: null },
  montana: { costo: null },
};

// Ruido suave: genera valores al azar en una cuadrícula gruesa y los mezcla para que cambien poco a poco.
// Así el terreno queda con manchas grandes (un bosque, un lago) en vez de casillas sueltas.
function crearRuido(aleatorio, ancho, alto, tamanoMancha) {
  const columnas = Math.ceil(ancho / tamanoMancha) + 2;
  const filas = Math.ceil(alto / tamanoMancha) + 2;
  const puntos = Array.from({ length: filas * columnas }, () => aleatorio());
  const valor = (f, c) => puntos[f * columnas + c];
  const suavizar = t => t * t * (3 - 2 * t); // Curva en forma de s para que la mezcla no se vea cuadrada

  return (fila, col) => {
    const y = fila / tamanoMancha;
    const x = col / tamanoMancha;
    const f = Math.floor(y);
    const c = Math.floor(x);
    const ty = suavizar(y - f);
    const tx = suavizar(x - c);
    const arriba = valor(f, c) * (1 - tx) + valor(f, c + 1) * tx;
    const abajo = valor(f + 1, c) * (1 - tx) + valor(f + 1, c + 1) * tx;
    return arriba * (1 - ty) + abajo * ty;
  };
}

// Revisa con una búsqueda simple si se puede llegar de una casilla a otra
function estanConectadas(mapa, origen, destino) {
  const vistas = new Set([origen]);
  const pendientes = [origen];
  while (pendientes.length) {
    const actual = pendientes.pop();
    if (actual === destino) return true;
    for (const vecina of vecinas(mapa, actual)) {
      if (!vistas.has(vecina)) {
        vistas.add(vecina);
        pendientes.push(vecina);
      }
    }
  }
  return false;
}

// Devuelve las casillas de arriba, abajo, izquierda y derecha que se pueden pisar
export function vecinas(mapa, celda) {
  const fila = Math.floor(celda / mapa.ancho);
  const col = celda % mapa.ancho;
  const resultado = [];
  const movimientos = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [df, dc] of movimientos) {
    const f = fila + df;
    const c = col + dc;
    if (f < 0 || f >= mapa.alto || c < 0 || c >= mapa.ancho) continue;
    const indice = f * mapa.ancho + c;
    if (TERRENOS[mapa.celdas[indice]].costo !== null) resultado.push(indice);
  }
  return resultado;
}

export function generarMapa(semilla = 1, ancho = 40, alto = 28) {
  const aleatorio = crearAleatorio(semilla);
  const relieve = crearRuido(aleatorio, ancho, alto, 7); // Altura: agua en lo bajo y montaña en lo alto
  const humedad = crearRuido(aleatorio, ancho, alto, 5); // Humedad: pantano o bosque

  // Paso 1: escoger el terreno de cada casilla según la altura y la humedad
  const celdas = [];
  for (let fila = 0; fila < alto; fila++) {
    for (let col = 0; col < ancho; col++) {
      const altura = relieve(fila, col);
      const agua = humedad(fila, col);
      let tipo = "llano";
      if (altura < 0.22) tipo = "agua";
      else if (altura > 0.8) tipo = "montana";
      else if (agua > 0.68) tipo = "pantano";
      else if (agua > 0.5) tipo = "bosque";
      celdas.push(tipo);
    }
  }

  // Paso 2: trazar dos carreteras, una horizontal y una vertical, que serpentean un poco.
  // La carretera hace de puente: pasa encima del agua y atraviesa las montañas.
  let fila = Math.floor(alto * (0.3 + aleatorio() * 0.4));
  for (let col = 0; col < ancho; col++) {
    celdas[fila * ancho + col] = "carretera";
    if (aleatorio() < 0.25 && fila > 2 && fila < alto - 3) {
      fila += aleatorio() < 0.5 ? -1 : 1;
      celdas[fila * ancho + col] = "carretera";
    }
  }
  let col = Math.floor(ancho * (0.3 + aleatorio() * 0.4));
  for (let f = 0; f < alto; f++) {
    celdas[f * ancho + col] = "carretera";
    if (aleatorio() < 0.25 && col > 2 && col < ancho - 3) {
      col += aleatorio() < 0.5 ? -1 : 1;
      celdas[f * ancho + col] = "carretera";
    }
  }

  const mapa = { ancho, alto, celdas };

  // Paso 3: escoger el depósito (origen) cerca de la esquina superior izquierda
  // y la base (destino) cerca de la inferior derecha, en casillas que se puedan pisar y que estén conectadas
  const transitable = i => TERRENOS[celdas[i]].costo !== null;
  const buscarCerca = (filaInicio, colInicio) => {
    for (let radio = 0; radio < Math.max(ancho, alto); radio++) {
      for (let df = -radio; df <= radio; df++) {
        for (let dc = -radio; dc <= radio; dc++) {
          const f = filaInicio + df;
          const c = colInicio + dc;
          if (f < 0 || f >= alto || c < 0 || c >= ancho) continue;
          const indice = f * ancho + c;
          if (transitable(indice)) return indice;
        }
      }
    }
    return 0;
  };
  mapa.origen = buscarCerca(2, 2);
  mapa.destino = buscarCerca(alto - 3, ancho - 3);

  // Si quedaron separados (por ejemplo, el destino en una isla), lo movemos a la carretera
  if (!estanConectadas(mapa, mapa.origen, mapa.destino)) {
    mapa.destino = celdas.lastIndexOf("carretera");
    mapa.origen = celdas.indexOf("carretera");
  }
  return mapa;
}

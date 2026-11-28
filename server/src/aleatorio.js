// Generador de números aleatorios con semilla.
// Math.random() da números distintos cada vez, así que no se podría repetir un experimento.
// Con una semilla, el mismo número de semilla siempre da la misma secuencia,
// y así cualquiera puede repetir exactamente la misma ejecución.
// Usa el método mulberry32, que es corto y suficiente para esto.
export function crearAleatorio(semilla = 1) {
  let estado = semilla >>> 0;
  return function () {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; // Número entre 0 y 1
  };
}

// Número entero entre 0 y maximo - 1
export function enteroAleatorio(aleatorio, maximo) {
  return Math.floor(aleatorio() * maximo);
}

// Desordena una lista (método de fisher-yates) sin cambiar la original
export function barajar(aleatorio, lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = enteroAleatorio(aleatorio, i + 1);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Cola de prioridad (montículo binario o "heap").
// Guarda elementos con un número de prioridad y siempre saca primero el de prioridad más baja.
// Dijkstra y A* la usan para escoger rápido cuál casilla revisar después.
// Una lista normal tendría que recorrerse entera cada vez; el montículo lo hace en pocos pasos.
//
// El montículo se guarda en un arreglo: el elemento en la posición i
// tiene a sus hijos en 2i + 1 y 2i + 2, y a su padre en (i - 1) / 2.
// La regla es que cada padre tiene menor prioridad que sus hijos, así que el menor siempre está en la posición 0.
export class ColaPrioridad {
  constructor() {
    this.datos = [];
  }

  estaVacia() {
    return this.datos.length === 0;
  }

  // Agrega al final y lo sube mientras sea menor que su padre
  agregar(valor, prioridad) {
    this.datos.push({ valor, prioridad });
    let i = this.datos.length - 1;
    while (i > 0) {
      const padre = Math.floor((i - 1) / 2);
      if (this.datos[padre].prioridad <= this.datos[i].prioridad) break;
      [this.datos[padre], this.datos[i]] = [this.datos[i], this.datos[padre]];
      i = padre;
    }
  }

  // Saca el primero, pone el último en su lugar y lo baja mientras sea mayor que alguno de sus hijos
  sacar() {
    const primero = this.datos[0];
    const ultimo = this.datos.pop();
    if (this.datos.length > 0) {
      this.datos[0] = ultimo;
      let i = 0;
      while (true) {
        const izquierdo = 2 * i + 1;
        const derecho = 2 * i + 2;
        let menor = i;
        if (izquierdo < this.datos.length && this.datos[izquierdo].prioridad < this.datos[menor].prioridad) menor = izquierdo;
        if (derecho < this.datos.length && this.datos[derecho].prioridad < this.datos[menor].prioridad) menor = derecho;
        if (menor === i) break;
        [this.datos[menor], this.datos[i]] = [this.datos[i], this.datos[menor]];
        i = menor;
      }
    }
    return primero.valor;
  }
}

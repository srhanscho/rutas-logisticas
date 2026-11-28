// Colores y nombres que usa toda la página

// Color de cada tipo de terreno en el mapa y su nombre para la leyenda
export const COLORES_TERRENO = {
  carretera: { color: "#77706a", nombre: "Carretera" },
  llano: { color: "#cfcb9c", nombre: "Llano" },
  bosque: { color: "#6f8e58", nombre: "Bosque" },
  pantano: { color: "#8a9a7c", nombre: "Pantano" },
  agua: { color: "#6e9fc0", nombre: "Agua" },
  montana: { color: "#8c6b52", nombre: "Montaña" },
};

// Los tres algoritmos que se comparan
export const ALGORITMOS = [
  {
    id: "dijkstra",
    nombre: "Dijkstra",
    color: "#b23a6b",
    formula: "puntaje = costo recorrido",
    resumen: "Revisa las casillas en orden de costo, como una mancha que crece igual hacia todos lados. Siempre encuentra la ruta más barata.",
  },
  {
    id: "aestrella",
    nombre: "A*",
    color: "#1f7a9c",
    formula: "puntaje = costo recorrido + distancia que falta",
    resumen: "Suma una estimación de lo que falta hasta la base, así que prefiere avanzar hacia ella. Encuentra la misma ruta que Dijkstra revisando menos casillas.",
  },
  {
    id: "ponderado",
    nombre: "A* ponderado",
    color: "#c77a12",
    formula: "puntaje = costo recorrido + peso × distancia que falta",
    resumen: "Le da más importancia a acercarse que a gastar poco. Es el más rápido, pero su ruta puede ser más cara: es una solución aproximada.",
  },
];

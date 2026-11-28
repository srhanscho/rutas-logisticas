// Dibuja el terreno en un canvas, las casillas que revisó el algoritmo y la ruta final.
// También avisa cuando se hace clic o se arrastra sobre una casilla, para poder editar el mapa.
import { useEffect, useRef } from "react";
import { COLORES_TERRENO } from "../datos/info.js";

const CELDA = 14; // Tamaño de cada casilla en píxeles

// Pasa un color "#rrggbb" a "rgba(r, g, b, opacidad)"
function conOpacidad(hex, opacidad) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacidad})`;
}

export default function Mapa({ mapa, origen, destino, visitados, cuantos, ruta, color, alEditar }) {
  const lienzo = useRef(null);
  const arrastrando = useRef(false);

  // Cada vez que cambia algo se vuelve a dibujar todo el canvas
  useEffect(() => {
    const ctx = lienzo.current.getContext("2d");
    const { ancho, alto, celdas } = mapa;
    const centro = i => [(i % ancho) * CELDA + CELDA / 2, Math.floor(i / ancho) * CELDA + CELDA / 2];

    // 1. El terreno
    celdas.forEach((tipo, i) => {
      ctx.fillStyle = COLORES_TERRENO[tipo].color;
      ctx.fillRect((i % ancho) * CELDA, Math.floor(i / ancho) * CELDA, CELDA, CELDA);
    });

    // 2. Una cuadrícula muy suave, como papel de mapa
    ctx.strokeStyle = "rgba(31, 38, 32, 0.08)";
    ctx.lineWidth = 1;
    for (let c = 0; c <= ancho; c++) {
      ctx.beginPath();
      ctx.moveTo(c * CELDA + 0.5, 0);
      ctx.lineTo(c * CELDA + 0.5, alto * CELDA);
      ctx.stroke();
    }
    for (let f = 0; f <= alto; f++) {
      ctx.beginPath();
      ctx.moveTo(0, f * CELDA + 0.5);
      ctx.lineTo(ancho * CELDA, f * CELDA + 0.5);
      ctx.stroke();
    }

    // 3. Las casillas revisadas hasta este momento de la animación.
    // Las últimas 25 se pintan más fuerte para que se vea el "frente" de la búsqueda.
    if (visitados) {
      const hasta = Math.min(cuantos, visitados.length);
      for (let k = 0; k < hasta; k++) {
        const i = visitados[k];
        ctx.fillStyle = conOpacidad(color, hasta - k <= 25 ? 0.85 : 0.42);
        ctx.fillRect((i % ancho) * CELDA + 1, Math.floor(i / ancho) * CELDA + 1, CELDA - 2, CELDA - 2);
      }
    }

    // 4. La ruta, solo cuando la animación terminó
    if (ruta && cuantos >= visitados.length) {
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const [grosor, tono] of [[7, "#1f2620"], [4, "#f5d547"]]) {
        ctx.beginPath();
        ruta.forEach((i, k) => {
          const [x, y] = centro(i);
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.lineWidth = grosor;
        ctx.strokeStyle = tono;
        ctx.stroke();
      }
    }

    // 5. El depósito (cuadrado) y la base (círculo)
    const [ox, oy] = centro(origen);
    ctx.fillStyle = "#1f2620";
    ctx.fillRect(ox - 7, oy - 7, 14, 14);
    ctx.fillStyle = "#f5d547";
    ctx.fillRect(ox - 3, oy - 3, 6, 6);
    const [dx, dy] = centro(destino);
    ctx.beginPath();
    ctx.arc(dx, dy, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "#1f2620";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#f5d547";
    ctx.fill();
  }, [mapa, origen, destino, visitados, cuantos, ruta, color]);

  // Convierte la posición del mouse a la casilla que está debajo
  function casillaBajoMouse(evento) {
    const caja = lienzo.current.getBoundingClientRect();
    const col = Math.floor(((evento.clientX - caja.left) / caja.width) * mapa.ancho);
    const fila = Math.floor(((evento.clientY - caja.top) / caja.height) * mapa.alto);
    if (col < 0 || col >= mapa.ancho || fila < 0 || fila >= mapa.alto) return null;
    return fila * mapa.ancho + col;
  }

  return (
    <canvas
      ref={lienzo}
      className="mapa"
      width={mapa.ancho * CELDA}
      height={mapa.alto * CELDA}
      aria-label="Mapa del terreno"
      onPointerDown={e => {
        arrastrando.current = true;
        const casilla = casillaBajoMouse(e);
        if (casilla !== null) alEditar(casilla, false);
      }}
      onPointerMove={e => {
        // Al arrastrar solo se dibujan obstáculos, no se mueven el depósito ni la base
        if (!arrastrando.current) return;
        const casilla = casillaBajoMouse(e);
        if (casilla !== null) alEditar(casilla, true);
      }}
      onPointerUp={() => (arrastrando.current = false)}
      onPointerLeave={() => (arrastrando.current = false)}
    />
  );
}

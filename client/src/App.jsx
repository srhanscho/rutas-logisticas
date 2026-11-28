// Componente principal de la aplicación.
// Guarda el mapa, el depósito, la base, la herramienta elegida, los resultados y el paso de la animación.
import { useEffect, useState } from "react";
import { obtenerMapa, calcularRutas } from "./api.js";
import { ALGORITMOS, COLORES_TERRENO } from "./datos/info.js";
import Mapa from "./components/Mapa.jsx";

// Herramientas para editar el mapa
const HERRAMIENTAS = [
  { id: "origen", nombre: "Mover depósito" },
  { id: "destino", nombre: "Mover base" },
  { id: "obstaculo", nombre: "Dibujar obstáculo" },
  { id: "borrar", nombre: "Borrar obstáculo" },
];

const formato = (valor, decimales = 0) => valor.toLocaleString("es-CO", { maximumFractionDigits: decimales });

export default function App() {
  const [semilla, setSemilla] = useState(4);
  const [mapa, setMapa] = useState(null);
  const [origen, setOrigen] = useState(null);
  const [destino, setDestino] = useState(null);
  const [herramienta, setHerramienta] = useState("obstaculo");
  const [peso, setPeso] = useState(2);
  const [velocidad, setVelocidad] = useState(8);
  const [resultados, setResultados] = useState(null);
  const [cuantos, setCuantos] = useState(0); // Cuántas casillas revisadas se muestran en la animación
  const [error, setError] = useState("");

  // Cada vez que cambia la semilla se pide un terreno nuevo
  useEffect(() => {
    obtenerMapa(semilla)
      .then(datos => {
        setMapa(datos);
        setOrigen(datos.origen);
        setDestino(datos.destino);
        setResultados(null);
        setError("");
      })
      .catch(e => setError(e.message));
  }, [semilla]);

  // El algoritmo que más casillas revisó marca cuándo termina la animación
  const maximo = resultados ? Math.max(...ALGORITMOS.map(a => resultados[a.id].visitados.length)) : 0;

  // Animación: en cada cuadro se muestran unas casillas más, hasta mostrarlas todas
  useEffect(() => {
    if (!resultados || cuantos >= maximo) return;
    const cuadro = requestAnimationFrame(() => setCuantos(c => c + velocidad));
    return () => cancelAnimationFrame(cuadro);
  }, [resultados, cuantos, maximo, velocidad]);

  // Pide al servidor las tres rutas y arranca la animación desde cero
  async function calcular() {
    try {
      const datos = await calcularRutas(mapa, origen, destino, peso);
      setResultados(datos);
      setCuantos(0);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  // Edita el mapa según la herramienta elegida. Si se cambia algo, los resultados anteriores ya no sirven.
  function editar(casilla, arrastrando) {
    const transitable = mapa.terrenos[mapa.celdas[casilla]].costo !== null;
    if (herramienta === "origen" && !arrastrando && transitable && casilla !== destino) setOrigen(casilla);
    else if (herramienta === "destino" && !arrastrando && transitable && casilla !== origen) setDestino(casilla);
    else if (herramienta === "obstaculo" && casilla !== origen && casilla !== destino) cambiarCasilla(casilla, "montana");
    else if (herramienta === "borrar" && !transitable) cambiarCasilla(casilla, "llano");
    else return;
    setResultados(null);
  }

  function cambiarCasilla(casilla, tipo) {
    setMapa(actual => {
      if (actual.celdas[casilla] === tipo) return actual;
      const celdas = [...actual.celdas];
      celdas[casilla] = tipo;
      return { ...actual, celdas };
    });
  }

  if (!mapa) return <div className="pagina">{error ? <p className="error">{error}</p> : <p>Cargando terreno…</p>}</div>;

  const terminado = resultados && cuantos >= maximo;
  const costoOptimo = resultados?.dijkstra.costo;

  return (
    <div className="pagina">
      <header className="cabecera">
        <p className="cabecera-curso">Actividad 3 · Desarrollo Web Full Stack</p>
        <h1>Rutas de suministro</h1>
        <p className="cabecera-texto">
          Un convoy debe llevar suministros desde el depósito (cuadrado) hasta la base (círculo). Cada terreno cuesta
          distinto: la carretera es rápida, el pantano es lento y el agua y la montaña no se pueden cruzar. Los tres
          algoritmos buscan la ruta más barata; los colores muestran las casillas que cada uno revisó.
        </p>
      </header>

      <section className="controles" aria-label="Controles">
        <div className="grupo">
          <span className="grupo-titulo">Terreno</span>
          <label className="campo-numero">
            Semilla
            <input type="number" min="1" max="9999" value={semilla} onChange={e => setSemilla(Number(e.target.value) || 1)} />
          </label>
          <button type="button" className="boton" onClick={() => setSemilla(Math.floor(Math.random() * 9999) + 1)}>
            Terreno al azar
          </button>
        </div>

        <div className="grupo">
          <span className="grupo-titulo">Editar el mapa (clic o arrastrar)</span>
          <div className="herramientas" role="radiogroup" aria-label="Herramienta">
            {HERRAMIENTAS.map(h => (
              <button
                key={h.id}
                type="button"
                role="radio"
                aria-checked={herramienta === h.id}
                className={herramienta === h.id ? "herramienta activa" : "herramienta"}
                onClick={() => setHerramienta(h.id)}
              >
                {h.nombre}
              </button>
            ))}
          </div>
        </div>

        <div className="grupo">
          <span className="grupo-titulo">Ajustes</span>
          <label className="deslizador">
            <span>Peso de A* ponderado <output>{peso}</output></span>
            <input type="range" min="1" max="6" step="0.5" value={peso} onChange={e => { setPeso(Number(e.target.value)); setResultados(null); }} />
          </label>
          <label className="deslizador">
            <span>Velocidad de la animación <output>{velocidad}</output></span>
            <input type="range" min="1" max="40" value={velocidad} onChange={e => setVelocidad(Number(e.target.value))} />
          </label>
        </div>

        <button type="button" className="boton-principal" onClick={calcular}>
          Calcular rutas
        </button>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      <section className="comparacion">
        {ALGORITMOS.map(algoritmo => {
          const r = resultados?.[algoritmo.id];
          const exceso = r && r.costo !== null && costoOptimo ? ((r.costo - costoOptimo) / costoOptimo) * 100 : null;
          return (
            <article key={algoritmo.id} className="tarjeta" style={{ "--color": algoritmo.color }}>
              <header className="tarjeta-cabecera">
                <h2>{algoritmo.nombre}</h2>
                <code>{algoritmo.formula}</code>
              </header>
              <Mapa
                mapa={mapa}
                origen={origen}
                destino={destino}
                visitados={r?.visitados}
                cuantos={cuantos}
                ruta={r?.ruta}
                color={algoritmo.color}
                alEditar={editar}
              />
              <dl className="cifras">
                <div>
                  <dt>Casillas revisadas</dt>
                  <dd>{r ? formato(Math.min(cuantos, r.visitados.length)) : "-"}</dd>
                </div>
                <div>
                  <dt>Costo de la ruta</dt>
                  <dd>{terminado ? (r.costo === null ? "Sin ruta" : formato(r.costo)) : "-"}</dd>
                </div>
                <div>
                  <dt>Frente al óptimo</dt>
                  <dd className={exceso === 0 ? "optima" : exceso > 0 ? "aproximada" : ""}>
                    {terminado && exceso !== null ? (exceso === 0 ? "Óptima" : `+${formato(exceso, 1)} %`) : "-"}
                  </dd>
                </div>
              </dl>
              <p className="tarjeta-resumen">{algoritmo.resumen}</p>
            </article>
          );
        })}
      </section>

      {terminado && resultados.dijkstra.ruta && (
        <section className="barras" aria-label="Comparación de casillas revisadas">
          <h3>Casillas revisadas para encontrar la ruta</h3>
          {ALGORITMOS.map(algoritmo => {
            const total = resultados[algoritmo.id].visitados.length;
            return (
              <div key={algoritmo.id} className="barra-fila">
                <span>{algoritmo.nombre}</span>
                <div className="barra">
                  <div style={{ width: `${(total / maximo) * 100}%`, background: algoritmo.color }} />
                </div>
                <span className="barra-valor">{formato(total)}</span>
              </div>
            );
          })}
        </section>
      )}

      <section className="leyenda" aria-label="Costo de cada terreno">
        <h3>Costo por casilla</h3>
        <ul>
          {Object.entries(COLORES_TERRENO).map(([id, t]) => (
            <li key={id}>
              <span className="muestra" style={{ background: t.color }} />
              {t.nombre}
              <strong>{mapa.terrenos[id].costo ?? "no se cruza"}</strong>
            </li>
          ))}
          <li><span className="muestra muestra-ruta" /> Ruta encontrada</li>
        </ul>
      </section>

      <footer className="pie">Han's Sebastián De Ávila Sánchez · Universidad de la Costa</footer>
    </div>
  );
}

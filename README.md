# Rutas de suministro: dijkstra vs a*

Aplicación web para la actividad 3 (10 %) de Desarrollo Web Full Stack:
aplicaciones de la programación en el ámbito militar, área de optimización de rutas y logística.

Autor: Han's Sebastián De Ávila Sánchez

## Qué hace

Un convoy tiene que llevar suministros desde un depósito hasta una base, cruzando un terreno con distintos costos:

| Terreno | Costo por casilla |
|---|---|
| Carretera | 1 |
| Llano | 2 |
| Bosque | 4 |
| Pantano | 6 |
| Agua y montaña | No se pueden cruzar |

La app calcula la ruta más barata con tres algoritmos y los muestra lado a lado:

- **Dijkstra**: revisa las casillas en orden de costo. Siempre encuentra la ruta más barata.
- **A\***: suma una estimación de lo que falta hasta la base. Encuentra la misma ruta revisando menos casillas.
- **A\* ponderado**: le da más peso a esa estimación. Es el más rápido, pero su ruta puede ser más cara.

Se ve en colores qué casillas revisó cada uno y al final se dibuja la ruta.
También se puede editar el mapa: mover el depósito y la base, y dibujar o borrar obstáculos.

## Tecnologías

- Frontend: react con vite (el mapa se dibuja en un canvas).
- Backend: node con express.
- Pruebas: el módulo de pruebas que ya trae node (`node --test`).

## Estructura de carpetas

```
rutas-logisticas-app/
├── api/
│   └── index.js               Entrada para vercel, usa la misma app de express
├── vercel.json                Configuración del despliegue en vercel
├── server/                    Backend
│   ├── src/
│   │   ├── aleatorio.js       Números aleatorios con semilla
│   │   ├── terreno.js         Tipos de terreno, costos y generador de mapas
│   │   ├── colaPrioridad.js   Cola de prioridad (montículo) que usan los algoritmos
│   │   ├── algoritmos/
│   │   │   └── busqueda.js    Dijkstra, a* y a* ponderado
│   │   ├── app.js             App de express con las rutas de la api
│   │   └── index.js           Arranca el servidor en el computador
│   └── test/
│       └── rutas.test.js      Pruebas
└── client/                    Frontend
    └── src/
        ├── App.jsx            Componente principal
        ├── api.js             Funciones que llaman al servidor
        ├── datos/info.js      Colores y textos de los algoritmos
        └── components/
            └── Mapa.jsx       Dibuja el terreno, las casillas revisadas y la ruta
```

## La idea principal

Dijkstra y a* son el mismo algoritmo con una sola diferencia, el puntaje con el que escogen la siguiente casilla:

```
Dijkstra:      puntaje = costo recorrido
A*:            puntaje = costo recorrido + distancia que falta
A* ponderado:  puntaje = costo recorrido + peso × distancia que falta
```

La "distancia que falta" es la distancia manhattan (casillas en horizontal más casillas en vertical).
Como nunca exagera el costo real, a* sigue encontrando la ruta más barata.
Si se multiplica por un peso mayor que 1, ya puede exagerar, y por eso a* ponderado pierde esa garantía.

## Cómo ejecutarla

Necesitas tener node instalado (versión 18 o más nueva).

1. Instalar las dependencias:

```
npm run install:all
```

2. Arrancar el servidor y la página al mismo tiempo:

```
npm run dev
```

3. Abrir en el navegador: http://localhost:5175

El servidor queda en el puerto 3003 y la página en el 5175.

## Cómo correr las pruebas

```
npm test
```

Las pruebas revisan, entre otras cosas, que dijkstra y a* den siempre el mismo costo,
que a* revise menos casillas, que no haya ruta cuando la base está encerrada
y que a* ponderado nunca dé un costo menor que el óptimo.

## Rutas de la api

| Método | Ruta | Qué recibe | Qué devuelve |
|---|---|---|---|
| GET | `/api/mapa?semilla=4` | La semilla en la url | Un terreno de 40 x 28 con depósito y base |
| POST | `/api/rutas` | `{ "mapa": {...}, "origen": 0, "destino": 10, "peso": 2 }` | El resultado de los tres algoritmos |

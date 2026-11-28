// Arranca el servidor en el computador.
// Las rutas están en app.js, aquí solo se elige el puerto y se pone a escuchar.
import app from "./app.js";

// Usamos API_PORT y no PORT, porque algunas herramientas ya usan PORT para la página de react
const PUERTO = process.env.API_PORT || 3003;

app.listen(PUERTO, () => console.log(`Servidor listo en http://localhost:${PUERTO}`));

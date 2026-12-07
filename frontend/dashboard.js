// La navegacion y los formularios funcionan en la misma pagina, sin framework.
import { token } from "./js/contexto.js";
import { cargarAutores } from "./js/autores.js";
import { cargarIndicadores } from "./js/indicadores.js";
import { cargarLibros } from "./js/libros.js";
import { cargarEjemplares } from "./js/ejemplares.js";
import { cargarLectores } from "./js/lectores.js";
import { cargarPrestamos, cargarSelectoresPrestamo } from "./js/prestamos.js";
import { cargarMultas } from "./js/multas.js";
import { actualizarSelectores } from "./js/selectores.js";
import "./js/navegacion.js";
import "./js/devolucion.js";
import "./js/sesion.js";

async function iniciarPanel() {
    if (!token) {
        window.location.href = "/frontend/login.html";
        return;
    }
    try {
        await cargarAutores();
        await Promise.all([cargarLibros(), cargarLectores()]);
        await cargarEjemplares();
        await cargarPrestamos();
        await cargarMultas();
        actualizarSelectores();
        await Promise.all([cargarIndicadores(), cargarSelectoresPrestamo()]);
    } catch (error) {
        document.getElementById("mensaje-inicio").textContent = error.message;
    }
}

document.addEventListener("biblioteca:actualizada", () => {
    actualizarSelectores();
    cargarSelectoresPrestamo();
    cargarIndicadores();
});

iniciarPanel();

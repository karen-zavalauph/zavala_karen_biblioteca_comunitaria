// Punto de entrada: carga los modulos e inicia los datos del panel.
import { token } from "./js/contexto.js";
import { cargarAutores } from "./js/autores.js";
import { cargarIndicadores } from "./js/indicadores.js";
import { cargarLibros, cargarAutoresEnSelector } from "./js/libros.js";
import { cargarEjemplares, cargarLibrosEnSelector } from "./js/ejemplares.js";
import { cargarLectores } from "./js/lectores.js";
import { cargarPrestamos, cargarSelectoresPrestamo } from "./js/prestamos.js";
import { cargarMultas } from "./js/multas.js";
import "./js/navegacion.js";
import "./js/devolucion.js";
import "./js/sesion.js";

if (!token) {
    window.location.href = "/frontend/login.html";
} else {
    cargarAutores();
    cargarIndicadores();
    cargarAutoresEnSelector();
    cargarLibrosEnSelector();
    cargarLibros()
    cargarLibros()
    .then(() => cargarEjemplares())
    .then(() => cargarLectores())
    .then(() => cargarPrestamos())
    .then(() => cargarMultas());
    cargarSelectoresPrestamo();
    cargarMultas();
}

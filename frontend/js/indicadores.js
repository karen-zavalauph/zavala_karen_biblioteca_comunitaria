import { token, mensaje } from "./contexto.js";

export async function cargarIndicadores() {
    try {
        const opciones = {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        };

        const rutas = [
            "/libros/",
            "/ejemplares/",
            "/lectores/",
            "/prestamos/"
        ];

        const respuestas = await Promise.all(
            rutas.map((ruta) => fetch(ruta, opciones))
        );

        if (respuestas.some((respuesta) => respuesta.status === 401)) {
            sessionStorage.removeItem("access_token");
            window.location.href = "/frontend/login.html";
            return;
        }

        const indiceError = respuestas.findIndex(
            (respuesta) => !respuesta.ok
        );

        if (indiceError !== -1) {
            throw new Error(
                `GET ${rutas[indiceError]} respondió HTTP ` +
                `${respuestas[indiceError].status}.`
            );
        }

        const [libros, ejemplares, lectores, prestamos] = await Promise.all(
            respuestas.map((respuesta) => respuesta.json())
        );

        document.getElementById("kpi-libros").textContent = libros.length;

        document.getElementById("kpi-ejemplares-disponibles").textContent =
            ejemplares.filter(
                (ejemplar) => ejemplar.estado === "disponible"
            ).length;

        document.getElementById("kpi-lectores").textContent = lectores.length;

        document.getElementById("kpi-prestamos-activos").textContent =
            prestamos.filter(
                (prestamo) => prestamo.fecha_devolucion === null
            ).length;
    } catch (error) {
        mensaje.textContent = error.message;
    }
}

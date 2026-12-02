import { token, tablaPrestamos, mensajePrestamos, estado } from "./contexto.js";
import { cargarIndicadores } from "./indicadores.js";
import { cargarEjemplares } from "./ejemplares.js";
import { cargarPrestamos, cargarSelectoresPrestamo } from "./prestamos.js";
import { cargarMultas } from "./multas.js";

const selectDevolucionRealizada = document.getElementById("devolucion-realizada");

export function fechaHoyLocal() {
    const hoy = new Date();

    return [
        hoy.getFullYear(),
        String(hoy.getMonth() + 1).padStart(2, "0"),
        String(hoy.getDate()).padStart(2, "0")
    ].join("-");
}

const modalDevolucion = document.getElementById("modal-devolucion");
const formularioModalDevolucion =
    document.getElementById("formulario-modal-devolucion");
selectDevolucionRealizada.addEventListener("change", () => {
    const realizada = selectDevolucionRealizada.value === "si";

    campoFechaDevolucion.hidden = !realizada;
    fechaDevolucionModal.required = realizada;

    if (realizada) {
        fechaDevolucionModal.min =
            estado.prestamoSeleccionadoParaDevolucion.fecha_prestamo;
        fechaDevolucionModal.max = fechaHoyLocal();
        fechaDevolucionModal.value = fechaHoyLocal();
    }
});

const campoFechaDevolucion =
    document.getElementById("campo-fecha-devolucion");
const fechaDevolucionModal =
    document.getElementById("fecha-devolucion-modal");
const mensajeModalDevolucion =
    document.getElementById("mensaje-modal-devolucion");

tablaPrestamos.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".devolver-prestamo");

    if (!boton) {
        return;
    }

    estado.prestamoSeleccionadoParaDevolucion = estado.prestamosCargados.find(
        (prestamo) => prestamo.id === Number(boton.dataset.id)
    );

    if (!estado.prestamoSeleccionadoParaDevolucion) {
        mensajePrestamos.textContent = "No se encontró ese préstamo.";
        return;
    }

    formularioModalDevolucion.reset();
    campoFechaDevolucion.hidden = true;
    fechaDevolucionModal.required = false;
    mensajeModalDevolucion.textContent = "";
    modalDevolucion.showModal();
});


document
    .getElementById("cancelar-modal-devolucion")
    .addEventListener("click", () => {
        modalDevolucion.close();
        estado.prestamoSeleccionadoParaDevolucion = null;
    });

formularioModalDevolucion.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (selectDevolucionRealizada.value === "no") {
        modalDevolucion.close();
        estado.prestamoSeleccionadoParaDevolucion = null;
        mensajePrestamos.textContent =
            "La devolución no se registró; el préstamo sigue activo.";
        return;
    }

    const prestamo = estado.prestamoSeleccionadoParaDevolucion;

    if (!prestamo) {
        mensajeModalDevolucion.textContent = "No se encontró ese préstamo.";
        return;
    }

    const fechaDevolucion = fechaDevolucionModal.value;

    if (fechaDevolucion !== fechaHoyLocal()) {
    mensajeModalDevolucion.textContent =
        "La fecha de devolución debe ser la fecha actual.";
    return;
}

    if (fechaDevolucion < prestamo.fecha_prestamo) {
        mensajeModalDevolucion.textContent =
            "La devolución no puede ser anterior a la fecha del préstamo.";
        return;
    }

    try {
        const respuesta = await fetch(`/prestamos/${prestamo.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                ejemplar_id: prestamo.ejemplar_id,
                lector_id: prestamo.lector_id,
                fecha_prestamo: prestamo.fecha_prestamo,
                fecha_limite: prestamo.fecha_limite,
                fecha_devolucion: fechaDevolucion
            })
        });

        const resultado = await respuesta.json().catch(() => ({}));

        if (respuesta.status === 401) {
            sessionStorage.removeItem("access_token");
            window.location.href = "/frontend/login.html";
            return;
        }

        if (!respuesta.ok) {
            throw new Error(
                typeof resultado.detail === "string"
                    ? resultado.detail
                    : "No se pudo registrar la devolución."
            );
        }

        modalDevolucion.close();
        estado.prestamoSeleccionadoParaDevolucion = null;

        await cargarEjemplares();
        await cargarPrestamos();
        await cargarSelectoresPrestamo();
        await cargarIndicadores();
        await cargarMultas();

        mensajePrestamos.textContent =
            "Devolución registrada. Si fue tardía, se generó la multa correspondiente.";
    } catch (error) {
        mensajeModalDevolucion.textContent = error.message;
    }
});

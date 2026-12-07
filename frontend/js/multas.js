import { cargarIndicadores } from "./indicadores.js";
import { token, tablaMultas, mensajeMultas, estado } from "./contexto.js";


const modalPagoMulta = document.getElementById("modal-pago-multa");
const formularioPagoMulta = document.getElementById("formulario-pago-multa");
const selectPagoMulta = document.getElementById("pago-multa-realizado");
const mensajeModalPagoMulta = document.getElementById("mensaje-modal-pago-multa");
const modalInformacionMulta = document.getElementById("modal-informacion-multa");
const detalleInformacionMulta = document.getElementById("detalle-informacion-multa");

let multaSeleccionada = null;

export async function cargarMultas() {
    mensajeMultas.textContent = "Cargando multas...";

    try {
        const respuesta = await fetch("/multas/", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (respuesta.status === 401) {
            sessionStorage.removeItem("access_token");
            window.location.href = "/frontend/login.html";
            return;
        }

        if (!respuesta.ok) {
            throw new Error(
                `No se pudieron cargar las multas (HTTP ${respuesta.status}).`
            );
        }

        estado.multasCargadas = await respuesta.json();
        mostrarMultas(estado.multasCargadas);



        mensajeMultas.textContent = estado.multasCargadas.length
            ? ""
            : "Todavía no hay multas registradas.";
    } catch (error) {
        mensajeMultas.textContent = error.message;
    }
}

export function mostrarMultas(multas) {
    tablaMultas.replaceChildren();

    multas.forEach((multa) => {

        const prestamo = estado.prestamosCargados.find(
    (elemento) => elemento.id === multa.prestamo_id
);


const ejemplar = prestamo
    ? estado.ejemplaresCargados.find(
        elemento => elemento.id === prestamo.ejemplar_id
    )
    : null;

const libro = ejemplar
    ? estado.librosCargados.find(
        elemento => elemento.id === ejemplar.libro_id
    )
    : null;

const nombreEjemplar = ejemplar
    ? `${libro?.titulo || `Libro ${ejemplar.libro_id}`} (${ejemplar.codigo})`
    : `Ejemplar del préstamo ${multa.prestamo_id}`;

    
const lector = prestamo
    ? estado.lectoresCargados.find(
        (elemento) => elemento.id === prestamo.lector_id
    )
    : null;


    
        const fila = document.createElement("tr");
        const estadoPago = multa.pagada === "si" ? "Sí" : "No";

        [
            lector ? lector.nombre : "Lector no encontrado",
            nombreEjemplar
        ].forEach((valor) => {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        [
            `L ${Number(multa.monto).toFixed(2)}`,
            estadoPago
        ].forEach(valor => {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        const celdaInformacion = document.createElement("td");
        const botonInformacion = document.createElement("button");
        botonInformacion.type = "button";
        botonInformacion.textContent = "Ver informaci\u00f3n";
        botonInformacion.className = "ver-informacion-multa";
        botonInformacion.dataset.id = multa.id;
        celdaInformacion.appendChild(botonInformacion);
        fila.appendChild(celdaInformacion);

        const celdaAcciones = document.createElement("td");

if (multa.pagada === "no") {
    const botonPagar = document.createElement("button");
    botonPagar.type = "button";
    botonPagar.textContent = "Marcar pagada";
    botonPagar.dataset.id = multa.id;
    botonPagar.classList.add("pagar-multa");
    celdaAcciones.appendChild(botonPagar);
} else {
    celdaAcciones.textContent = "Pagada";
}

fila.appendChild(celdaAcciones);
        tablaMultas.appendChild(fila);
    });
}

document.getElementById("buscar-multa").addEventListener("input", (evento) => {
    const normalizar = texto =>
        String(texto)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("es-HN");

    const busqueda = normalizar(evento.target.value.trim());

    const filtradas = estado.multasCargadas.filter((multa) => {
        const prestamo = estado.prestamosCargados.find(
            item => item.id === multa.prestamo_id
        );
        const ejemplar = prestamo
            ? estado.ejemplaresCargados.find(
                item => item.id === prestamo.ejemplar_id
            )
            : null;
        const libro = ejemplar
            ? estado.librosCargados.find(
                item => item.id === ejemplar.libro_id
            )
            : null;
        const lector = prestamo
            ? estado.lectoresCargados.find(
                item => item.id === prestamo.lector_id
            )
            : null;

        const estadoPago = multa.pagada === "si"
            ? "si pagada"
            : "no pendiente";

        const datosBusqueda = [
            lector?.nombre || "",
            lector?.identificacion || "",
            libro?.titulo || "",
            ejemplar?.codigo || "",
            prestamo?.id || "",
            prestamo?.fecha_prestamo || "",
            prestamo?.fecha_limite || "",
            prestamo?.fecha_devolucion || "pendiente",
            estadoPago
        ].join(" ");

        return normalizar(datosBusqueda).includes(busqueda);
    });

    const posicionX = window.scrollX;
const posicionY = window.scrollY;

mostrarMultas(filtradas);

requestAnimationFrame(() => {
    window.scrollTo(posicionX, posicionY);
});

    mensajeMultas.textContent = filtradas.length
        ? ""
        : "No se encontraron multas que coincidan con la búsqueda.";
});

tablaMultas.addEventListener("click", (evento) => {
    const botonInformacion = evento.target.closest(".ver-informacion-multa");
    if (botonInformacion) {
        const multa = estado.multasCargadas.find(
            elemento => elemento.id === Number(botonInformacion.dataset.id)
        );
        if (!multa) {
            mensajeMultas.textContent = "No se encontr\u00f3 esa multa.";
            return;
        }

        const prestamo = estado.prestamosCargados.find(
            elemento => elemento.id === multa.prestamo_id
        );
        const ejemplar = prestamo
            ? estado.ejemplaresCargados.find(elemento => elemento.id === prestamo.ejemplar_id)
            : null;
        const libro = ejemplar
            ? estado.librosCargados.find(elemento => elemento.id === ejemplar.libro_id)
            : null;
        const lector = prestamo
            ? estado.lectoresCargados.find(elemento => elemento.id === prestamo.lector_id)
            : null;
        const nombreEjemplar = ejemplar
            ? `${libro?.titulo || `Libro ${ejemplar.libro_id}`} (${ejemplar.codigo})`
            : "Ejemplar no encontrado";
        const datos = [
            ["Multa", `#${multa.id}`],
            ["Pr\u00e9stamo", prestamo ? `#${prestamo.id}` : "No encontrado"],
            ["Lector", lector?.nombre || "No encontrado"],
            ["Ejemplar / libro", nombreEjemplar],
            ["Fecha del pr\u00e9stamo", prestamo?.fecha_prestamo || "No disponible"],
            ["Fecha l\u00edmite", prestamo?.fecha_limite || "No disponible"],
            ["Fecha de devoluci\u00f3n", prestamo?.fecha_devolucion || "Pendiente"],
            ["Monto", `L ${Number(multa.monto).toFixed(2)}`],
            ["Estado de pago", multa.pagada === "si" ? "Pagada" : "Pendiente"]
        ];

        detalleInformacionMulta.replaceChildren();
        for (const [etiqueta, valor] of datos) {
            const bloque = document.createElement("div");
            const titulo = document.createElement("dt");
            const texto = document.createElement("dd");
            titulo.textContent = etiqueta;
            texto.textContent = valor;
            bloque.append(titulo, texto);
            detalleInformacionMulta.appendChild(bloque);
        }
        modalInformacionMulta.showModal();
        return;
    }

    const boton = evento.target.closest(".pagar-multa");
    if (!boton) return;

    multaSeleccionada = estado.multasCargadas.find(
        multa => multa.id === Number(boton.dataset.id)
    );

    if (!multaSeleccionada) {
        mensajeMultas.textContent = "No se encontró esa multa.";
        return;
    }

    formularioPagoMulta.reset();
    mensajeModalPagoMulta.textContent = "";
    modalPagoMulta.showModal();
});

document.querySelectorAll("[data-cerrar-pago-multa]").forEach(boton => {
    boton.addEventListener("click", () => {
        modalPagoMulta.close();
        multaSeleccionada = null;
    });
});

formularioPagoMulta.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (selectPagoMulta.value === "no") {
        modalPagoMulta.close();
        multaSeleccionada = null;
        mensajeMultas.textContent =
            "No se registró el pago; la multa sigue pendiente.";
        return;
    }

    if (selectPagoMulta.value !== "si" || !multaSeleccionada) return;

    const multa = multaSeleccionada;

    try {
        const respuesta = await fetch(`/multas/${multa.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                prestamo_id: multa.prestamo_id,
                monto: multa.monto,
                pagada: "si"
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
                    : "No se pudo actualizar la multa."
            );
        }

        modalPagoMulta.close();
        multaSeleccionada = null;

        await cargarMultas();
        await cargarIndicadores();
        mensajeMultas.textContent = "Multa marcada como pagada.";
    } catch (error) {
        mensajeModalPagoMulta.textContent = error.message;
    }

});

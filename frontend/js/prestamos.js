import { marcarGuardando } from "./dialogos.js";
import { token, tablaPrestamos, mensajePrestamos, selectorEjemplarPrestamo, selectorLectorPrestamo, estado } from "./contexto.js";
import { cargarIndicadores } from "./indicadores.js";

export async function cargarPrestamos() {
    mensajePrestamos.textContent = "Cargando préstamos...";

    try {
        const respuesta = await fetch("/prestamos/", {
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
                `No se pudieron cargar los préstamos (HTTP ${respuesta.status}).`
            );
        }

        estado.prestamosCargados = await respuesta.json();
        mostrarPrestamos(estado.prestamosCargados);

        mensajePrestamos.textContent = estado.prestamosCargados.length
            ? ""
            : "Todavía no hay préstamos registrados.";
    } catch (error) {
        mensajePrestamos.textContent = error.message;
    }
}

export function mostrarPrestamos(prestamos) {
    tablaPrestamos.replaceChildren();

   const prestamosOrdenados = [...prestamos].sort(
    (a, b) =>
        b.fecha_prestamo.localeCompare(a.fecha_prestamo) ||
        b.id - a.id
);

let mesAnterior = null;

prestamosOrdenados.forEach((prestamo) => {
    const mesActual = prestamo.fecha_prestamo.slice(0, 7);

    if (mesActual !== mesAnterior) {
        const fechaMes = new Date(`${mesActual}-01T12:00:00`);
        const nombreMes = new Intl.DateTimeFormat("es-HN", {
            month: "long",
            year: "numeric"
        }).format(fechaMes);

        const filaMes = document.createElement("tr");
        filaMes.classList.add("fila-mes-prestamos");

        const celdaMes = document.createElement("td");
        celdaMes.colSpan = 7;
        celdaMes.textContent =
            nombreMes.charAt(0).toLocaleUpperCase("es-HN") +
            nombreMes.slice(1);

        filaMes.appendChild(celdaMes);
        tablaPrestamos.appendChild(filaMes);

        mesAnterior = mesActual;
    }
    
        const ejemplar = estado.ejemplaresCargados.find(
            (elemento) => elemento.id === prestamo.ejemplar_id
        );

        const libro = ejemplar
            ? estado.librosCargados.find(
                (elemento) => elemento.id === ejemplar.libro_id
            )
            : null;

        const lector = estado.lectoresCargados.find(
            (elemento) => elemento.id === prestamo.lector_id
        );

        const nombreLibro = libro
            ? `${libro.titulo} (${ejemplar.codigo})`
            : `Ejemplar ID ${prestamo.ejemplar_id}`;

        const nombreLector = lector
            ? `${lector.nombre} (${lector.identificacion})`
            : `Lector ID ${prestamo.lector_id}`;

        const fila = document.createElement("tr");

        [
            prestamo.id,
            nombreLibro,
            nombreLector,
            prestamo.fecha_prestamo,
            prestamo.fecha_limite,
            prestamo.fecha_devolucion || "Pendiente"
        ].forEach((valor) => {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        const celdaAcciones = document.createElement("td");

if (prestamo.fecha_devolucion === null) {
    const botonDevolver = document.createElement("button");
    botonDevolver.type = "button";
    botonDevolver.textContent = "Registrar devolución";
    botonDevolver.dataset.id = prestamo.id;
    botonDevolver.classList.add("devolver-prestamo");
    celdaAcciones.appendChild(botonDevolver);
} else {
    celdaAcciones.textContent = "Devuelto";
}

fila.appendChild(celdaAcciones);
        tablaPrestamos.appendChild(fila);
    });
}

export async function cargarSelectoresPrestamo() {
    try {
        const opciones = {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        };

        const [
    respuestaEjemplares,
    respuestaLectores,
    respuestaPrestamos
] = await Promise.all([
    fetch("/ejemplares/", opciones),
    fetch("/lectores/", opciones),
    fetch("/prestamos/", opciones)
]);


        if (
            respuestaEjemplares.status === 401 ||
            respuestaLectores.status === 401 ||
            respuestaPrestamos.status === 401
        ) {
            sessionStorage.removeItem("access_token");
            window.location.href = "/frontend/login.html";
            return;
        }

        if (!respuestaEjemplares.ok || !respuestaLectores.ok || !respuestaPrestamos.ok) {
            throw new Error("No se pudieron cargar los datos de los selectores.");
        }

        const [ejemplares, lectores, prestamos] = await Promise.all([
    respuestaEjemplares.json(),
    respuestaLectores.json(),
    respuestaPrestamos.json()
]);

const ejemplaresConPrestamoActivo = new Set(
    prestamos
        .filter(prestamo => !prestamo.fecha_devolucion)
        .map(prestamo => prestamo.ejemplar_id)
);

selectorEjemplarPrestamo.replaceChildren(
    new Option("Selecciona un ejemplar", "")
);

ejemplares
    .filter(
        ejemplar =>
            ejemplar.activo &&
            ejemplar.estado === "disponible" &&
            !ejemplaresConPrestamoActivo.has(ejemplar.id) &&
            estado.librosCargados.some(
                libro =>
                    libro.id === ejemplar.libro_id &&
                    libro.activo
            )
    )
    .forEach(ejemplar => {
        const libro = estado.librosCargados.find(
            elemento => elemento.id === ejemplar.libro_id
        );

        selectorEjemplarPrestamo.appendChild(
            new Option(
                `${libro?.titulo || `Libro ${ejemplar.libro_id}`} — ${ejemplar.codigo}`,
                ejemplar.id
            )
        );
    });
        

        selectorLectorPrestamo.replaceChildren(
            new Option("Selecciona un lector", "")
        );

        lectores.filter(lector => lector.activo).forEach((lector) => {
            selectorLectorPrestamo.appendChild(
                new Option(
                    `${lector.nombre} — ${lector.identificacion}`,
                    lector.id
                )
            );
        });
    } catch (error) {
        mensajePrestamos.textContent = error.message;
    }
}

document.getElementById("buscar-prestamo").addEventListener("input", (evento) => {
    const busqueda = evento.target.value.trim().toLocaleLowerCase("es-HN");

    const filtrados = estado.prestamosCargados.filter((prestamo) => {
        const ejemplar = estado.ejemplaresCargados.find(
            item => item.id === prestamo.ejemplar_id
        );
        const libro = ejemplar
            ? estado.librosCargados.find(item => item.id === ejemplar.libro_id)
            : null;
        const lector = estado.lectoresCargados.find(
            item => item.id === prestamo.lector_id
        );

        const fecha = new Date(`${prestamo.fecha_prestamo}T12:00:00`);
        const nombreMes = new Intl.DateTimeFormat("es-HN", {
            month: "long",
            year: "numeric"
        }).format(fecha);

        const datosBusqueda = [
            lector?.nombre || "",
            lector?.identificacion || "",
            libro?.titulo || "",
            ejemplar?.codigo || "",
            nombreMes,
            prestamo.fecha_prestamo.slice(0, 7)
        ].join(" ").toLocaleLowerCase("es-HN");

        return datosBusqueda.includes(busqueda);
    });

   const posicionX = window.scrollX;
const posicionY = window.scrollY;

mostrarPrestamos(filtrados);

requestAnimationFrame(() => {
    window.scrollTo(posicionX, posicionY);
});

    mensajePrestamos.textContent = filtrados.length
        ? ""
        : "No se encontraron préstamos que coincidan con la búsqueda.";
});

document
    .getElementById("formulario-prestamo")
    .addEventListener("submit", async (evento) => {
        evento.preventDefault();
        const dialogo = document.getElementById("modal-prestamo");
        if (dialogo.dataset.guardando === "si") return;
        marcarGuardando(dialogo, true);
        const mensajeFormulario = document.getElementById("mensaje-formulario-prestamo");
        mensajeFormulario.textContent = "Registrando préstamo...";

        const nuevoPrestamo = {
            ejemplar_id: Number(selectorEjemplarPrestamo.value),
            lector_id: Number(selectorLectorPrestamo.value),
            fecha_prestamo: document.getElementById("prestamo-fecha").value,
            fecha_limite: document.getElementById("prestamo-limite").value
        };

        mensajePrestamos.textContent = "Registrando préstamo...";

        try {
            const respuesta = await fetch("/prestamos/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(nuevoPrestamo)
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
                        : "No se pudo registrar el préstamo."
                );
            }

            evento.target.reset();
            dialogo.close();
            await cargarPrestamos();
            await cargarSelectoresPrestamo();
            await cargarIndicadores();

            mensajePrestamos.textContent =
                `Préstamo ${resultado.id} registrado correctamente.`;
        } catch (error) {
            mensajeFormulario.textContent = error.message;
        } finally {
            marcarGuardando(dialogo, false);
        }
    });

document.querySelector('[data-nuevo="prestamo"]').addEventListener("click", async () => {
    await cargarSelectoresPrestamo();
    document.getElementById("formulario-prestamo").reset();
    document.getElementById("mensaje-formulario-prestamo").textContent = "";
    document.getElementById("modal-prestamo").showModal();
});

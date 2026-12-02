import { token, tablaLectores, mensajeLectores, estado } from "./contexto.js";
import { cargarIndicadores } from "./indicadores.js";

export async function cargarLectores() {
    mensajeLectores.textContent = "Cargando lectores...";

    try {
        const respuesta = await fetch("/lectores/", {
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
                `No se pudieron cargar los lectores (HTTP ${respuesta.status}).`
            );
        }

        estado.lectoresCargados = await respuesta.json();
        mostrarLectores(estado.lectoresCargados);

        mensajeLectores.textContent = estado.lectoresCargados.length
            ? ""
            : "Todavía no hay lectores registrados.";
    } catch (error) {
        mensajeLectores.textContent = error.message;
    }
}

export function mostrarLectores(lectores) {
    tablaLectores.replaceChildren();

    lectores.forEach((lector) => {
        const fila = document.createElement("tr");

        [
            lector.id,
            lector.nombre,
            lector.identificacion,
            lector.telefono
        ].forEach((valor) => {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        const celdaAcciones = document.createElement("td");

const botonEditar = document.createElement("button");
botonEditar.type = "button";
botonEditar.textContent = "Editar";
botonEditar.dataset.id = lector.id;
botonEditar.classList.add("editar-lector");

const botonEliminar = document.createElement("button");
botonEliminar.type = "button";
botonEliminar.textContent = "Eliminar";
botonEliminar.dataset.id = lector.id;
botonEliminar.classList.add("eliminar-lector");

celdaAcciones.append(botonEditar, botonEliminar);
fila.appendChild(celdaAcciones);
        tablaLectores.appendChild(fila);
    });
}

document.getElementById("buscar-lector").addEventListener("input", (evento) => {
    const busqueda = evento.target.value.trim().toLocaleLowerCase();

    const filtrados = estado.lectoresCargados.filter((lector) =>
        lector.nombre.toLocaleLowerCase().includes(busqueda) ||
        lector.identificacion.toLocaleLowerCase().includes(busqueda)
    );

    mostrarLectores(filtrados);

    mensajeLectores.textContent = filtrados.length
        ? ""
        : "No se encontraron lectores que coincidan con la búsqueda.";
});

document
    .getElementById("formulario-lector")
    .addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const datosLector = {
            nombre: document.getElementById("lector-nombre").value.trim(),
            identificacion: document
                .getElementById("lector-identificacion")
                .value.trim(),
            telefono: document.getElementById("lector-telefono").value.trim()
        };

        const esEdicion = estado.lectorEditandoId !== null;
        const url = esEdicion
            ? `/lectores/${estado.lectorEditandoId}`
            : "/lectores/";

        mensajeLectores.textContent = esEdicion
            ? "Actualizando lector..."
            : "Guardando lector...";

        try {
            const respuesta = await fetch(url, {
                method: esEdicion ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(datosLector)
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
                        : "No se pudo guardar el lector."
                );
            }

            evento.target.reset();
            estado.lectorEditandoId = null;
            document.querySelector(
                "#formulario-lector button[type='submit']"
            ).textContent = "Agregar lector";

            document.getElementById("buscar-lector").value = "";
            await cargarLectores();

            mensajeLectores.textContent = esEdicion
                ? "Lector actualizado correctamente."
                : `Lector "${resultado.nombre}" agregado correctamente.`;
        } catch (error) {
            mensajeLectores.textContent = error.message;
        }
    });

tablaLectores.addEventListener("click", async (evento) => {
    const boton = evento.target.closest(".eliminar-lector");

    if (!boton) {
        return;
    }

    if (!window.confirm(`¿Eliminar al lector con ID ${boton.dataset.id}?`)) {
        return;
    }

    try {
        const respuesta = await fetch(`/lectores/${boton.dataset.id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (respuesta.status === 401) {
            sessionStorage.removeItem("access_token");
            window.location.href = "/frontend/login.html";
            return;
        }

        const resultado = await respuesta.json().catch(() => ({}));

        if (!respuesta.ok) {
            throw new Error(
                typeof resultado.detail === "string"
                    ? resultado.detail
                    : "No se pudo eliminar el lector."
            );
        }

        await cargarLectores();
        await cargarIndicadores();
        mensajeLectores.textContent = "Lector eliminado correctamente.";
    } catch (error) {
        mensajeLectores.textContent = error.message;
    }
});

tablaLectores.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".editar-lector");

    if (!boton) {
        return;
    }

    const lector = estado.lectoresCargados.find(
        (elemento) => elemento.id === Number(boton.dataset.id)
    );

    if (!lector) {
        mensajeLectores.textContent = "No se encontró ese lector.";
        return;
    }

    estado.lectorEditandoId = lector.id;
    document.getElementById("lector-nombre").value = lector.nombre;
    document.getElementById("lector-identificacion").value =
        lector.identificacion;
    document.getElementById("lector-telefono").value = lector.telefono;

    document.querySelector(
        "#formulario-lector button[type='submit']"
    ).textContent = "Actualizar lector";

    document.getElementById("formulario-lector").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

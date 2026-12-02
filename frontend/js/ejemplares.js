import { token, tablaEjemplares, mensajeEjemplares, selectorLibroEjemplar, estado } from "./contexto.js";
import { cargarIndicadores } from "./indicadores.js";

export async function cargarEjemplares() {
    mensajeEjemplares.textContent = "Cargando ejemplares...";

    try {
        const respuesta = await fetch("/ejemplares/", {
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
                `No se pudieron cargar los ejemplares (HTTP ${respuesta.status}).`
            );
        }

        estado.ejemplaresCargados = await respuesta.json();
        mostrarEjemplares(estado.ejemplaresCargados);

        mensajeEjemplares.textContent = estado.ejemplaresCargados.length
            ? ""
            : "Todavía no hay ejemplares registrados.";
    } catch (error) {
        mensajeEjemplares.textContent = error.message;
    }
}

export function mostrarEjemplares(ejemplares) {
    tablaEjemplares.replaceChildren();

    ejemplares.forEach((ejemplar) => {
        const libro = estado.librosCargados.find(
    (elemento) => elemento.id === ejemplar.libro_id
);
        const fila = document.createElement("tr");

        [
            ejemplar.id,
           libro ? libro.titulo : `Libro ID ${ejemplar.libro_id}`,
            ejemplar.codigo,
            ejemplar.estado
        ].forEach((valor) => {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });

       const celdaAcciones = document.createElement("td");

const botonEditar = document.createElement("button");
botonEditar.type = "button";
botonEditar.textContent = "Editar";
botonEditar.dataset.id = ejemplar.id;
botonEditar.classList.add("editar-ejemplar");

const botonEliminar = document.createElement("button");
botonEliminar.type = "button";
botonEliminar.textContent = "Eliminar";
botonEliminar.dataset.id = ejemplar.id;
botonEliminar.classList.add("eliminar-ejemplar");

celdaAcciones.append(botonEditar, botonEliminar);
fila.appendChild(celdaAcciones);
        tablaEjemplares.appendChild(fila);
    });
}

export async function cargarLibrosEnSelector() {
    try {
        const respuesta = await fetch("/libros/", {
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
            throw new Error("No se pudieron cargar los libros para el selector.");
        }

        const libros = await respuesta.json();
        const opcionInicial = document.createElement("option");
        opcionInicial.value = "";
        opcionInicial.textContent = "Selecciona un libro";

        selectorLibroEjemplar.replaceChildren(opcionInicial);

        libros.forEach((libro) => {
            const opcion = document.createElement("option");
            opcion.value = libro.id;
            opcion.textContent = `${libro.titulo} — ${libro.isbn}`;
            selectorLibroEjemplar.appendChild(opcion);
        });
    } catch (error) {
        mensajeEjemplares.textContent = error.message;
    }
}

document.getElementById("buscar-ejemplar").addEventListener("input", (evento) => {
    const busqueda = evento.target.value.trim().toLocaleLowerCase();

    const filtrados = estado.ejemplaresCargados.filter((ejemplar) =>
        ejemplar.codigo.toLocaleLowerCase().includes(busqueda)
    );

    mostrarEjemplares(filtrados);

    mensajeEjemplares.textContent = filtrados.length
        ? ""
        : "No se encontraron ejemplares con ese código.";
});

// formulario ejemplares
document
    .getElementById("formulario-ejemplar")
    .addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const datosEjemplar = {
            libro_id: Number(selectorLibroEjemplar.value),
            codigo: document.getElementById("ejemplar-codigo").value.trim(),
            estado: document.getElementById("ejemplar-estado").value
        };

        const esEdicion = estado.ejemplarEditandoId !== null;
        const url = esEdicion
            ? `/ejemplares/${estado.ejemplarEditandoId}`
            : "/ejemplares/";

        mensajeEjemplares.textContent = esEdicion
            ? "Actualizando ejemplar..."
            : "Guardando ejemplar...";

        try {
            const respuesta = await fetch(url, {
                method: esEdicion ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(datosEjemplar)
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
                        : "No se pudo guardar el ejemplar."
                );
            }

            evento.target.reset();
            estado.ejemplarEditandoId = null;
            document.querySelector(
                "#formulario-ejemplar button[type='submit']"
            ).textContent = "Agregar ejemplar";

            document.getElementById("buscar-ejemplar").value = "";
            await cargarEjemplares();
            await cargarIndicadores();

            mensajeEjemplares.textContent = esEdicion
                ? "Ejemplar actualizado correctamente."
                : `Ejemplar "${resultado.codigo}" agregado correctamente.`;
        } catch (error) {
            mensajeEjemplares.textContent = error.message;
        }
    });

tablaEjemplares.addEventListener("click", async (evento) => {
    const boton = evento.target.closest(".eliminar-ejemplar");

    if (!boton) {
        return;
    }

    if (!window.confirm(`¿Eliminar el ejemplar con ID ${boton.dataset.id}?`)) {
        return;
    }

    try {
        const respuesta = await fetch(`/ejemplares/${boton.dataset.id}`, {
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
                    : "No se pudo eliminar el ejemplar."
            );
        }

        await cargarEjemplares();
        await cargarIndicadores();
        mensajeEjemplares.textContent = "Ejemplar eliminado correctamente.";
    } catch (error) {
        mensajeEjemplares.textContent = error.message;
    }
});

//editar ejemplares
tablaEjemplares.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".editar-ejemplar");

    if (!boton) {
        return;
    }

    const ejemplar = estado.ejemplaresCargados.find(
        (elemento) => elemento.id === Number(boton.dataset.id)
    );

    if (!ejemplar) {
        mensajeEjemplares.textContent = "No se encontró ese ejemplar.";
        return;
    }

    if (ejemplar.estado === "prestado") {
        mensajeEjemplares.textContent =
            "No se edita un ejemplar prestado desde este módulo.";
        return;
    }

    estado.ejemplarEditandoId = ejemplar.id;
    selectorLibroEjemplar.value = String(ejemplar.libro_id);
    document.getElementById("ejemplar-codigo").value = ejemplar.codigo;
    document.getElementById("ejemplar-estado").value = ejemplar.estado;

    document.querySelector(
        "#formulario-ejemplar button[type='submit']"
    ).textContent = "Actualizar ejemplar";

    document.getElementById("formulario-ejemplar").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

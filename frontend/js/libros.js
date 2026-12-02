import { token, tablaLibros, mensajeLibros, selectorAutorLibro, estado } from "./contexto.js";
import { cargarIndicadores } from "./indicadores.js";

export async function cargarLibros() {
    mensajeLibros.textContent = "Cargando libros...";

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
            throw new Error(`No se pudieron cargar los libros (HTTP ${respuesta.status}).`);
        }

        estado.librosCargados = await respuesta.json();
        mostrarLibros(estado.librosCargados);

        mensajeLibros.textContent = estado.librosCargados.length
            ? ""
            : "Todavía no hay libros registrados.";
    } catch (error) {
        mensajeLibros.textContent = error.message;
    }
}

export function mostrarLibros(libros) {
    tablaLibros.replaceChildren();

    libros.forEach((libro) => {
        const fila = document.createElement("tr");

        const celdaId = document.createElement("td");
        celdaId.textContent = libro.id;

        const celdaPortada = document.createElement("td");
        const isbnPortada = String(libro.isbn || "")
            .replace(/[^0-9Xx]/g, "")
            .toUpperCase();

        if (/^(\d{10}|\d{13})$/.test(isbnPortada)) {
            const imagen = document.createElement("img");
            imagen.src =
                `https://covers.openlibrary.org/b/isbn/${isbnPortada}-M.jpg?default=false`;
            imagen.alt = `Portada de ${libro.titulo}`;
            imagen.loading = "lazy";
            imagen.classList.add("portada-libro");
            imagen.onerror = () => {
                celdaPortada.textContent = "Sin portada";
            };
            celdaPortada.appendChild(imagen);
        } else {
            celdaPortada.textContent = "Sin portada";
        }

        fila.appendChild(celdaId);
        fila.appendChild(celdaPortada);

        [
            libro.titulo,
            libro.isbn,
            libro.autor_id,
            libro.categoria,
            libro.anio,
            libro.editorial
        ].forEach((valor) => {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        const celdaAcciones = document.createElement("td");

        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.textContent = "Editar";
        botonEditar.dataset.id = libro.id;
        botonEditar.classList.add("editar-libro");

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.textContent = "Eliminar";
        botonEliminar.dataset.id = libro.id;
        botonEliminar.classList.add("eliminar-libro");

        celdaAcciones.append(botonEditar, botonEliminar);
        fila.appendChild(celdaAcciones);
        tablaLibros.appendChild(fila);
    });
}

export async function cargarAutoresEnSelector() {
    try {
        const respuesta = await fetch("/autores/", {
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
            throw new Error("No se pudieron cargar los autores para el selector.");
        }

        const autores = await respuesta.json();
        const opcionInicial = document.createElement("option");
        opcionInicial.value = "";
        opcionInicial.textContent = "Selecciona un autor";

        selectorAutorLibro.replaceChildren(opcionInicial);

        autores.forEach((autor) => {
            const opcion = document.createElement("option");
            opcion.value = autor.id;
            opcion.textContent = autor.nombre_autor;
            selectorAutorLibro.appendChild(opcion);
        });
    } catch (error) {
        mensajeLibros.textContent = error.message;
    }
}

document.getElementById("buscar-libro").addEventListener("input", (evento) => {
    const busqueda = evento.target.value.trim().toLocaleLowerCase();

    const librosFiltrados = estado.librosCargados.filter((libro) =>
        libro.titulo.toLocaleLowerCase().includes(busqueda) ||
        libro.isbn.toLocaleLowerCase().includes(busqueda)
    );

    mostrarLibros(librosFiltrados);

    mensajeLibros.textContent = librosFiltrados.length
        ? ""
        : "No se encontraron libros que coincidan con la búsqueda.";
});

//función para agregar libros
document
    .getElementById("formulario-libro")
    .addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const datosLibro = {
            titulo: document.getElementById("libro-titulo").value.trim(),
            isbn: document.getElementById("libro-isbn").value.trim(),
            autor_id: Number(selectorAutorLibro.value),
            categoria: document.getElementById("libro-categoria").value.trim(),
            anio: Number(document.getElementById("libro-anio").value),
            editorial: document.getElementById("libro-editorial").value.trim()
        };

        const esEdicion = estado.libroEditandoId !== null;
        const url = esEdicion
            ? `/libros/${estado.libroEditandoId}`
            : "/libros/";

        mensajeLibros.textContent = esEdicion
            ? "Actualizando libro..."
            : "Guardando libro...";

        try {
            const respuesta = await fetch(url, {
                method: esEdicion ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(datosLibro)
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
                        : "No se pudo guardar el libro."
                );
            }

            evento.target.reset();
            estado.libroEditandoId = null;
            document.querySelector(
                "#formulario-libro button[type='submit']"
            ).textContent = "Agregar libro";

            document.getElementById("buscar-libro").value = "";
            await cargarLibros();
            await cargarIndicadores();

            mensajeLibros.textContent = esEdicion
                ? "Libro actualizado correctamente."
                : `Libro "${resultado.titulo}" agregado correctamente.`;
        } catch (error) {
            mensajeLibros.textContent = error.message;
        }
    });

//eliminar libros
tablaLibros.addEventListener("click", async (evento) => {
    const boton = evento.target.closest(".eliminar-libro");

    if (!boton) {
        return;
    }

    if (!window.confirm(`¿Eliminar el libro con ID ${boton.dataset.id}?`)) {
        return;
    }

    try {
        const respuesta = await fetch(`/libros/${boton.dataset.id}`, {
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
                    : "No se pudo eliminar el libro."
            );
        }

        await cargarLibros();
        await cargarIndicadores();
        mensajeLibros.textContent = "Libro eliminado correctamente.";
    } catch (error) {
        mensajeLibros.textContent = error.message;
    }
});

//editar libros
tablaLibros.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".editar-libro");

    if (!boton) {
        return;
    }

    const libro = estado.librosCargados.find(
        (elemento) => elemento.id === Number(boton.dataset.id)
    );

    if (!libro) {
        mensajeLibros.textContent = "No se encontró ese libro.";
        return;
    }

    estado.libroEditandoId = libro.id;
    document.getElementById("libro-titulo").value = libro.titulo;
    document.getElementById("libro-isbn").value = libro.isbn;
    selectorAutorLibro.value = String(libro.autor_id);
    document.getElementById("libro-categoria").value = libro.categoria;
    document.getElementById("libro-anio").value = libro.anio;
    document.getElementById("libro-editorial").value = libro.editorial;

    document.querySelector(
        "#formulario-libro button[type='submit']"
    ).textContent = "Actualizar libro";

    document.getElementById("formulario-libro").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

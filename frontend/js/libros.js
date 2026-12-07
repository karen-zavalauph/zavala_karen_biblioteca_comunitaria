import { crearCrud } from "./crud.js";
import { estado } from "./contexto.js";
import { portadaLibro } from "./portadas.js";
import { actualizarSelectores } from "./selectores.js";

const gestor = crearCrud({
    singular: "libro", plural: "libros", propiedad: "librosCargados",
    nombre: "libro", nuevo: "Nuevo libro", mensaje: "mensaje-libros",
    campos: [
        { clave: "titulo", id: "libro-titulo" },
        { clave: "isbn", id: "libro-isbn" },
        { clave: "autor_id", id: "libro-autor", numero: true },
        { clave: "categoria", id: "libro-categoria" },
        { clave: "anio", id: "libro-anio", numero: true },
        { clave: "editorial", id: "libro-editorial" }
    ],
    etiqueta: registro => registro.titulo,
    busqueda: registro => `${registro.titulo} ${registro.isbn}`,
    agruparPor: libro => libro.categoria || "Sin categoría",
ordenar: (a, b) =>
    (a.categoria || "Sin categoría").localeCompare(
        b.categoria || "Sin categoría",
        "es",
        { sensitivity: "base" }
    ) ||
    a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }),
    columnas: registro => [registro.id, portadaLibro(registro), registro.titulo, registro.isbn, estado.autoresCargados.find(autor => autor.id === registro.autor_id)?.nombre_autor || registro.autor_id, registro.categoria, registro.anio, registro.editorial]
});

export const cargarLibros = gestor.cargar;
export const mostrarLibros = gestor.mostrar;

export const cargarAutoresEnSelector = actualizarSelectores;



const campoTituloLibro = document.getElementById("libro-titulo");
const selectorAutorLibro = document.getElementById("libro-autor");
const enlaceOpenLibrary = document.getElementById("enlace-openlibrary");

function actualizarEnlaceOpenLibrary() {
    const url = new URL("https://openlibrary.org/search");
    const titulo = campoTituloLibro.value.trim();
    const autor = selectorAutorLibro.selectedOptions[0]?.textContent.trim();

    if (titulo) {
        url.searchParams.set("title", titulo);
    }

    if (selectorAutorLibro.value && autor) {
        url.searchParams.set("author", autor);
    }

    enlaceOpenLibrary.href = url.toString();
}

campoTituloLibro.addEventListener("input", actualizarEnlaceOpenLibrary);
selectorAutorLibro.addEventListener("change", actualizarEnlaceOpenLibrary);
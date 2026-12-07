import { crearCrud } from "./crud.js";
import { estado } from "./contexto.js";
import { actualizarSelectores } from "./selectores.js";



function obtenerLibro(ejemplar) {
    return estado.librosCargados.find(
        libro => libro.id === ejemplar.libro_id
    );
}

function obtenerCategoria(ejemplar) {
    return obtenerLibro(ejemplar)?.categoria || "Sin categoría";
}


const gestor = crearCrud({
    singular: "ejemplar", plural: "ejemplares", propiedad: "ejemplaresCargados",
    nombre: "ejemplar", nuevo: "Nuevo ejemplar", mensaje: "mensaje-ejemplares",
    campos: [
        { clave: "libro_id", id: "ejemplar-libro", numero: true },
        { clave: "codigo", id: "ejemplar-codigo" },
        { clave: "estado", id: "ejemplar-estado" }
    ],
    puedeEditar: registro => registro.estado !== "prestado",
    etiqueta: registro => registro.codigo,
    busqueda: registro => {
    const libro = obtenerLibro(registro);
    return `${libro?.titulo || ""} ${registro.codigo}`;
},
    agruparPor: obtenerCategoria,
ordenar: (a, b) => {
    const libroA = obtenerLibro(a);
    const libroB = obtenerLibro(b);

    return obtenerCategoria(a).localeCompare(
        obtenerCategoria(b),
        "es",
        { sensitivity: "base" }
    ) ||
    (libroA?.titulo || "").localeCompare(
        libroB?.titulo || "",
        "es",
        { sensitivity: "base" }
    ) ||
    String(a.codigo).localeCompare(String(b.codigo), "es", {
        numeric: true,
        sensitivity: "base"
    });
},
    columnas: registro => {
    const libro = estado.librosCargados.find(
        elemento => elemento.id === registro.libro_id
    );

    return [
        registro.id,
        libro?.titulo || `Libro ${registro.libro_id}`,
        libro?.editorial || "Sin editorial",
        registro.codigo,
        registro.estado
    ];
}
});

export const cargarEjemplares = gestor.cargar;
export const mostrarEjemplares = gestor.mostrar;

export const cargarLibrosEnSelector = actualizarSelectores;

function generarCodigoDewey(clase) {
    const patron = new RegExp(`^${clase}-(\\d+)$`);

    const numerosUsados = estado.ejemplaresCargados
        .map(ejemplar => String(ejemplar.codigo).match(patron))
        .filter(coincidencia => coincidencia !== null)
        .map(coincidencia => Number(coincidencia[1]));

    const siguiente = numerosUsados.length
        ? Math.max(...numerosUsados) + 1
        : 1;

    return `${clase}-${String(siguiente).padStart(3, "0")}`;
}

document
    .getElementById("ejemplar-libro")
    .addEventListener("change", evento => {
        const libro = estado.librosCargados.find(
            elemento => elemento.id === Number(evento.target.value)
        );

        const campoCodigo = document.getElementById("ejemplar-codigo");
        const mensajeFormulario = document.getElementById(
            "mensaje-formulario-ejemplar"
        );

        if (!libro) {
            campoCodigo.value = "";
            return;
        }

        const coincidencia = String(libro.categoria).match(/^(\d{3})\s*-/);

        if (!coincidencia) {
            campoCodigo.value = "";
            mensajeFormulario.textContent =
                "Asigna una categoría Dewey al libro antes de crear el ejemplar.";
            return;
        }

        campoCodigo.value = generarCodigoDewey(coincidencia[1]);
        mensajeFormulario.textContent = "";
    });

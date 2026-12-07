import { crearCrud } from "./crud.js";
import { estado } from "./contexto.js";
import { actualizarSelectores } from "./selectores.js";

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
    busqueda: registro => registro.codigo,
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

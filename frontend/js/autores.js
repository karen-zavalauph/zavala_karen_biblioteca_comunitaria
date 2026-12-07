import { crearCrud } from "./crud.js";

const gestor = crearCrud({
    singular: "autor", plural: "autores", propiedad: "autoresCargados",
    nombre: "autor", nuevo: "Nuevo autor", mensaje: "mensaje",
    campos: [
        { clave: "nombre_autor", id: "nombre-autor" }
    ],
    etiqueta: registro => registro.nombre_autor,
    busqueda: registro => registro.nombre_autor,
    ordenar: (a, b) =>
    a.nombre_autor.localeCompare(
        b.nombre_autor,
        "es",
        { sensitivity: "base" }
    ),
    agruparPor: autor =>
    autor.nombre_autor
        .trim()
        .charAt(0)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleUpperCase("es"),
    columnas: registro => [registro.id, registro.nombre_autor]
});

export const cargarAutores = gestor.cargar;
export const mostrarAutores = gestor.mostrar;

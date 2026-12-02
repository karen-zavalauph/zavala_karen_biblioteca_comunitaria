import { crearCrud } from "./crud.js";

const gestor = crearCrud({
    singular: "autor", plural: "autores", propiedad: "autoresCargados",
    nombre: "autor", nuevo: "Nuevo autor", mensaje: "mensaje",
    campos: [
        { clave: "nombre_autor", id: "nombre-autor" }
    ],
    etiqueta: registro => registro.nombre_autor,
    busqueda: registro => registro.nombre_autor,
    columnas: registro => [registro.id, registro.nombre_autor]
});

export const cargarAutores = gestor.cargar;
export const mostrarAutores = gestor.mostrar;

import { crearCrud } from "./crud.js";

const gestor = crearCrud({
    singular: "lector", plural: "lectores", propiedad: "lectoresCargados",
    nombre: "lector", nuevo: "Nuevo lector", mensaje: "mensaje-lectores",
    campos: [
        { clave: "nombre", id: "lector-nombre" },
        { clave: "identificacion", id: "lector-identificacion" },
        { clave: "telefono", id: "lector-telefono" }
    ],
    etiqueta: registro => registro.nombre,
    busqueda: registro => `${registro.nombre} ${registro.identificacion}`,
    columnas: registro => [registro.id, registro.nombre, registro.identificacion, registro.telefono]
});

export const cargarLectores = gestor.cargar;
export const mostrarLectores = gestor.mostrar;

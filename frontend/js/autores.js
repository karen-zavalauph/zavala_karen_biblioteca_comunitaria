import { crearCrud } from "./crud.js";
import { confirmarAccion } from "./dialogos.js";

function normalizarNombre(nombre) {
    return nombre
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .replace(/\s+/g, " ")
        .toLocaleLowerCase("es");
}

const gestor = crearCrud({
    singular: "autor", plural: "autores", propiedad: "autoresCargados",
    nombre: "autor", nuevo: "Nuevo autor", mensaje: "mensaje",
    campos: [
        { clave: "nombre_autor", id: "nombre-autor" }
    ],
    etiqueta: registro => registro.nombre_autor,
    busqueda: registro => registro.nombre_autor,
    confirmarDuplicado: async ({ datos, registroActual, registros }) => {
        const nombreNormalizado = normalizarNombre(datos.nombre_autor);
        const duplicado = registros.some(autor =>
            autor.id !== registroActual?.id &&
            normalizarNombre(autor.nombre_autor) === nombreNormalizado
        );

        if (!duplicado) return true;

        return confirmarAccion(
            "Autor ya registrado",
            `Ya hay un autor con el nombre «${datos.nombre_autor.trim()}». ¿Deseas registrar otro con ese mismo nombre?`,
            "Registrar de todos modos"
        );
    },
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

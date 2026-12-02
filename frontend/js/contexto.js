// Referencias compartidas y estado de los modulos del panel.
export const token = sessionStorage.getItem("access_token");
export const tablaAutores = document.getElementById("tabla-autores");
export const mensaje = document.getElementById("mensaje");

//referencias a libros
export const tablaLibros = document.getElementById("tabla-libros");
export const mensajeLibros = document.getElementById("mensaje-libros");
export const selectorAutorLibro = document.getElementById("libro-autor");

//referencias a ejemplares
export const tablaEjemplares = document.getElementById("tabla-ejemplares");
export const mensajeEjemplares = document.getElementById("mensaje-ejemplares");
export const selectorLibroEjemplar = document.getElementById("ejemplar-libro");

//referencias a lectores
export const tablaLectores = document.getElementById("tabla-lectores");
export const mensajeLectores = document.getElementById("mensaje-lectores");

//referencias a préstamos
export const tablaPrestamos = document.getElementById("tabla-prestamos");
export const mensajePrestamos = document.getElementById("mensaje-prestamos");
export const selectorEjemplarPrestamo = document.getElementById("prestamo-ejemplar");
export const selectorLectorPrestamo = document.getElementById("prestamo-lector");

//referencias a multas
export const tablaMultas = document.getElementById("tabla-multas");
export const mensajeMultas = document.getElementById("mensaje-multas");

export const estado = {
    librosCargados: [],
    libroEditandoId: null,
    ejemplaresCargados: [],
    ejemplarEditandoId: null,
    lectoresCargados: [],
    lectorEditandoId: null,
    prestamosCargados: [],
    prestamoSeleccionadoParaDevolucion: null,
    multasCargadas: []
};

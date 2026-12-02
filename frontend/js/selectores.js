import { estado } from "./contexto.js";

function llenar(selectorId, registros, etiqueta, texto, actual) {
    const selector = document.getElementById(selectorId);
    selector.replaceChildren(new Option(texto, ""));
    for (const registro of registros) {
        if (registro.activo || registro.id === actual) {
            const nombre = etiqueta(registro) + (registro.activo ? "" : " (inactivo)");
            selector.appendChild(new Option(nombre, registro.id));
        }
    }
    if (actual) selector.value = String(actual);
}

export function actualizarSelectores(registro = {}) {
    llenar("libro-autor", estado.autoresCargados, autor => autor.nombre_autor, "Selecciona un autor", registro.autor_id);
    llenar("ejemplar-libro", estado.librosCargados, libro => libro.titulo, "Selecciona un libro", registro.libro_id);
}

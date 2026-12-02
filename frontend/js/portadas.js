export function portadaLibro(libro) {
    const isbn = String(libro.isbn || "").replace(/[^0-9Xx]/g, "").toUpperCase();
    const contenedor = document.createElement("span");
    contenedor.textContent = "Sin portada";
    if (/^(\d{10}|\d{13})$/.test(isbn)) {
        const imagen = document.createElement("img");
        imagen.src = `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`;
        imagen.alt = `Portada de ${libro.titulo}`;
        imagen.loading = "lazy";
        imagen.className = "portada-libro";
        imagen.onerror = () => contenedor.replaceChildren(document.createTextNode("Sin portada"));
        contenedor.replaceChildren(imagen);
    }
    return contenedor;
}

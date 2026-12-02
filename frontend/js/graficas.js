function elemento(etiqueta, clase, texto) {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
}

export function mostrarDona(id, segmentos, excluidos) {
    const contenedor = document.getElementById(id);
    const total = segmentos.reduce((suma, segmento) => suma + segmento.valor, 0);
    const figura = elemento("figure", "figura-dona");
    const dona = elemento("div", "dona");
    let avance = 0;
    const colores = segmentos.map(segmento => {
        const inicio = avance;
        avance += total ? segmento.valor / total * 100 : 0;
        return `${segmento.color} ${inicio}% ${avance}%`;
    });
    dona.style.background = total ? `conic-gradient(${colores.join(",")})` : "#e6e4ee";
    dona.setAttribute("role", "img");
    dona.setAttribute("aria-label", segmentos.map(segmento => `${segmento.nombre}: ${segmento.valor}`).join(". "));
    const centro = elemento("div", "centro-dona");
    centro.append(elemento("strong", "", total), elemento("span", "", "Ejemplares"));
    dona.appendChild(centro);
    figura.appendChild(dona);
    const leyenda = elemento("figcaption", "leyenda-dona");
    for (const segmento of segmentos) {
        const fila = elemento("div", "fila-leyenda");
        const marca = elemento("i", "marca-leyenda");
        marca.style.background = segmento.color;
        marca.setAttribute("aria-hidden", "true");
        fila.append(marca, elemento("span", "", segmento.nombre), elemento("strong", "", segmento.valor));
        leyenda.appendChild(fila);
    }
    figura.appendChild(leyenda);
    contenedor.replaceChildren(figura);
    const nota = !total ? "Aún no hay ejemplares activos para representar." : excluidos ? `${excluidos} ejemplares fuera de circulación por desactivación.` : "Todos los ejemplares activos están incluidos.";
    contenedor.appendChild(elemento("p", "nota-grafica", nota));
}

export function mostrarBarras(id, registros) {
    const contenedor = document.getElementById(id);
    const maximo = Math.max(1, ...registros.map(registro => registro.valor));
    const barras = elemento("div", "barras-mensuales");
    for (const registro of registros) {
        const columna = elemento("div", "columna-barra");
        const pista = elemento("div", "pista-barra");
        const barra = elemento("div", "barra-mes");
        barra.style.height = `${registro.valor / maximo * 100}%`;
        barra.title = `${registro.nombre}: ${registro.valor} préstamos`;
        pista.appendChild(barra);
        columna.append(elemento("strong", "valor-barra", registro.valor), pista, elemento("span", "etiqueta-barra", registro.nombre));
        barras.appendChild(columna);
    }
    contenedor.replaceChildren(barras);
    if (registros.every(registro => registro.valor === 0)) contenedor.appendChild(elemento("p", "nota-grafica", "Sin préstamos registrados en este período."));
}

export function mostrarCategorias(id, registros) {
    const contenedor = document.getElementById(id);
    contenedor.replaceChildren();
    if (!registros.length) {
        contenedor.appendChild(elemento("p", "nota-grafica", "Agrega libros para ver sus categorías."));
        return;
    }
    const maximo = Math.max(...registros.map(registro => registro.valor));
    for (const registro of registros) {
        const fila = elemento("div", "fila-categoria");
        const encabezado = elemento("div", "etiqueta-categoria");
        encabezado.append(elemento("span", "", registro.nombre), elemento("strong", "", registro.valor));
        const pista = elemento("div", "pista-categoria");
        const barra = elemento("span", "barra-categoria");
        barra.style.width = `${registro.valor / maximo * 100}%`;
        pista.appendChild(barra);
        fila.append(encabezado, pista);
        contenedor.appendChild(fila);
    }
}

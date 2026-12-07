import { solicitar } from "./api.js";
import { resumirBiblioteca } from "./estadisticas.js";
import { mostrarDona, mostrarBarras, mostrarCategorias } from "./graficas.js";

let ultimaCarga = 0;


function mostrarLibrosMasPrestados(libros) {
    const lista = document.getElementById("lista-libros-mas-prestados");
    lista.replaceChildren();

    if (libros.length === 0) {
        const aviso = document.createElement("li");
        aviso.textContent = "Todavía no hay préstamos registrados.";
        lista.appendChild(aviso);
        return;
    }

    for (const libro of libros) {
        const fila = document.createElement("li");
        const titulo = document.createElement("span");
        const cantidad = document.createElement("strong");

        titulo.textContent = libro.titulo;
        cantidad.textContent =
            `${libro.cantidad} ${libro.cantidad === 1 ? "préstamo" : "préstamos"}`;

        fila.append(titulo, cantidad);
        lista.appendChild(fila);
    }
}


export async function cargarIndicadores() {
    const carga = ++ultimaCarga;
    const mensaje = document.getElementById("mensaje-inicio");
    try {
        const [libros, ejemplares, lectores, prestamos, multas] = await Promise.all(
            ["libros", "ejemplares", "lectores", "prestamos", "multas"].map(recurso => solicitar(`/${recurso}/`))
        );
        if (carga !== ultimaCarga) return;
        const resumen = resumirBiblioteca({ libros, ejemplares, lectores, prestamos, multas });
        mostrarLibrosMasPrestados(resumen.librosMasPrestados);
        document.getElementById("kpi-libros").textContent = resumen.libros;
        document.getElementById("kpi-ejemplares-disponibles").textContent = resumen.disponibilidad[0].valor;
        document.getElementById("kpi-lectores").textContent = resumen.lectores;
        document.getElementById("kpi-prestamos-activos").textContent = resumen.prestamosActivos;
        mostrarDona("grafica-disponibilidad", resumen.disponibilidad, resumen.excluidos);
        mostrarBarras("grafica-prestamos", resumen.meses);
        mostrarCategorias("grafica-categorias", resumen.categorias);
        const moneda = valor => new Intl.NumberFormat("es-HN", { style: "currency", currency: "HNL" }).format(valor);
        const filas = [
            ["Préstamos devueltos", resumen.devueltos],
            ["Préstamos vencidos sin devolver", resumen.vencidos],
            ["Multas pendientes de pago", moneda(resumen.multasPendientes)],
            ["Multas pagadas", moneda(resumen.multasPagadas)]
        ];
        const tabla = document.getElementById("tabla-metricas");
        tabla.replaceChildren();
        for (const [indicador, valor] of filas) {
            const fila = document.createElement("tr");
            const nombre = document.createElement("td");
            nombre.textContent = indicador;
            const dato = document.createElement("td");
            dato.textContent = valor;
            fila.append(nombre, dato);
            tabla.appendChild(fila);
        }
        mensaje.textContent = "";
    } catch (error) {
        if (carga === ultimaCarga) mensaje.textContent = `No se pudieron actualizar las estadísticas: ${error.message}`;
    }
}

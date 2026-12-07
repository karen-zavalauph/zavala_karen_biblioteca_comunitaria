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


function mostrarMultasPendientes(multas, prestamos, ejemplares, libros, lectores) {
    const lista = document.getElementById("lista-multas-pendientes");
    lista.replaceChildren();

    const pendientes = multas.filter(multa => multa.pagada === "no");

    if (pendientes.length === 0) {
        const aviso = document.createElement("li");
        aviso.textContent = "No hay multas pendientes.";
        lista.appendChild(aviso);
        return;
    }

    for (const multa of pendientes) {
        const prestamo = prestamos.find(item => item.id === multa.prestamo_id);
        const ejemplar = prestamo
            ? ejemplares.find(item => item.id === prestamo.ejemplar_id)
            : null;
        const libro = ejemplar
            ? libros.find(item => item.id === ejemplar.libro_id)
            : null;
        const lector = prestamo
            ? lectores.find(item => item.id === prestamo.lector_id)
            : null;

        const fila = document.createElement("li");
        const detalle = document.createElement("span");
        const monto = document.createElement("strong");

        const nombreLibro = libro?.titulo || "Libro no encontrado";
        const codigo = ejemplar?.codigo ? ` (${ejemplar.codigo})` : "";

        detalle.textContent =
            `${lector?.nombre || "Lector no encontrado"} — ${nombreLibro}${codigo}`;
        monto.textContent = new Intl.NumberFormat("es-HN", {
            style: "currency",
            currency: "HNL"
        }).format(Number(multa.monto));

        fila.append(detalle, monto);
        lista.appendChild(fila);
    }
}



function mostrarPrestamosAtrasados(atrasados) {
    const lista = document.getElementById("lista-prestamos-atrasados");
    lista.replaceChildren();

    if (atrasados.length === 0) {
        const aviso = document.createElement("li");
        aviso.textContent = "No hay préstamos atrasados.";
        lista.appendChild(aviso);
        return;
    }

    for (const prestamo of atrasados) {
        const fila = document.createElement("li");
        const detalle = document.createElement("span");
        const atraso = document.createElement("strong");

        detalle.textContent =
            `${prestamo.lector} — ${prestamo.libro} (${prestamo.codigo_ejemplar})`;
        atraso.textContent =
            `${prestamo.dias_atraso} días de atraso · venció ${prestamo.fecha_limite}`;

        fila.append(detalle, atraso);
        lista.appendChild(fila);
    }
}


export async function cargarIndicadores() {
    const carga = ++ultimaCarga;
    const mensaje = document.getElementById("mensaje-inicio");
    try {
        const [libros, ejemplares, lectores, prestamos, multas, atrasados] =
    await Promise.all([
        solicitar("/libros/"),
        solicitar("/ejemplares/"),
        solicitar("/lectores/"),
        solicitar("/prestamos/"),
        solicitar("/multas/"),
        solicitar("/prestamos/atrasados")
    ]);
        if (carga !== ultimaCarga) return;
        const resumen = resumirBiblioteca({ libros, ejemplares, lectores, prestamos, multas });
        mostrarLibrosMasPrestados(resumen.librosMasPrestados);
        mostrarMultasPendientes(multas, prestamos, ejemplares, libros, lectores);
        mostrarPrestamosAtrasados(atrasados);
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

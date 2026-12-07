// Calculos puros: no se simulan datos, tendencias ni porcentajes de crecimiento.
export function resumirBiblioteca(datos, fecha = new Date()) {
    const libros = datos.libros.filter(libro => libro.activo);
    const librosActivos = new Set(libros.map(libro => libro.id));
    const ejemplares = datos.ejemplares.filter(ejemplar => ejemplar.activo && librosActivos.has(ejemplar.libro_id));
    const disponibilidad = [
        { nombre: "Disponibles", valor: ejemplares.filter(ejemplar => ejemplar.estado === "disponible").length, color: "#1f1760" },
        { nombre: "Prestados", valor: ejemplares.filter(ejemplar => ejemplar.estado === "prestado").length, color: "#f6c500" },
        { nombre: "Dañados", valor: ejemplares.filter(ejemplar => ejemplar.estado === "dañado").length, color: "#a99dcc" }
    ];
    const meses = [];
    for (let i = 5; i >= 0; i--) {
        const mes = new Date(fecha.getFullYear(), fecha.getMonth() - i, 1);
        const clave = `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, "0")}`;
        meses.push({
            nombre: mes.toLocaleDateString("es-HN", { month: "short", year: "2-digit" }),
            valor: datos.prestamos.filter(prestamo => prestamo.fecha_prestamo.startsWith(clave)).length
        });
    }
    const categorias = new Map();
    for (const libro of libros) {
        const nombre = libro.categoria.trim().toLocaleLowerCase("es");
        categorias.set(nombre, (categorias.get(nombre) || 0) + 1);
    }
    const prestamosActivos = datos.prestamos.filter(prestamo => !prestamo.fecha_devolucion);
    const hoy = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;


    const ejemplaresPorId = new Map(
    datos.ejemplares.map(ejemplar => [ejemplar.id, ejemplar])
);
const librosPorId = new Map(
    datos.libros.map(libro => [libro.id, libro])
);
const prestamosPorLibro = new Map();

for (const prestamo of datos.prestamos) {
    const ejemplar = ejemplaresPorId.get(prestamo.ejemplar_id);
    const libro = ejemplar ? librosPorId.get(ejemplar.libro_id) : null;

    if (!libro) continue;

    const actual = prestamosPorLibro.get(libro.id) || {
        id: libro.id,
        titulo: libro.titulo,
        cantidad: 0
    };

    actual.cantidad += 1;
    prestamosPorLibro.set(libro.id, actual);
}

const librosMasPrestados = [...prestamosPorLibro.values()]
    .sort((a, b) =>
        b.cantidad - a.cantidad ||
        a.titulo.localeCompare(b.titulo, "es")
    )
    .slice(0, 10);

    return {
        libros: libros.length,
        lectores: datos.lectores.filter(lector => lector.activo).length,
        ejemplares: ejemplares.length,
        excluidos: datos.ejemplares.length - ejemplares.length,
        disponibilidad,
        meses,
        categorias: [...categorias].map(([nombre, valor]) => ({ nombre, valor })).sort((a, b) => b.valor - a.valor || a.nombre.localeCompare(b.nombre, "es")).slice(0, 5),
        prestamosActivos: prestamosActivos.length,
        devueltos: datos.prestamos.filter(prestamo => prestamo.fecha_devolucion).length,
        vencidos: prestamosActivos.filter(prestamo => prestamo.fecha_limite < hoy).length,
        multasPendientes: datos.multas.filter(multa => multa.pagada === "no").reduce((suma, multa) => suma + Number(multa.monto), 0),
        multasPagadas: datos.multas.filter(multa => multa.pagada === "si").reduce((suma, multa) => suma + Number(multa.monto), 0),
        librosMasPrestados,
    };
}

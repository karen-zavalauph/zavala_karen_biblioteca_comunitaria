from modelos.prestamo import Prestamo
from repositorios.base import RepositorioBase


class PrestamoRepositorio(RepositorioBase):
    tabla = "Prestamo"
    modelo = Prestamo
    columnas = {
        "ejemplar_id": "ejemplar_id",
        "lector_id": "lector_id",
        "fecha_prestamo": "fecha_prestamo",
        "fecha_limite": "fecha_limite",
        "fecha_devolucion": "fecha_devolucion",
    }

    def obtener_lector(self, lector_id):
        return self.conexion.execute(
            "SELECT id, activo FROM Lector WHERE id = ?", (lector_id,)
        ).fetchone()

    def obtener_ejemplar_para_prestamo(self, ejemplar_id):
        return self.conexion.execute(
            "SELECT e.estado, e.activo, l.activo AS libro_activo "
            "FROM Ejemplar e JOIN Libro l ON l.id = e.libro_id WHERE e.id = ?",
            (ejemplar_id,),
        ).fetchone()

    def ejemplar_tiene_prestamo_activo(self, ejemplar_id):
        return self.conexion.execute(
            "SELECT id FROM Prestamo WHERE ejemplar_id = ? AND fecha_devolucion IS NULL",
            (ejemplar_id,),
        ).fetchone()

    def contar_prestamos_activos(self, lector_id):
        return self.conexion.execute(
            "SELECT COUNT(*) AS total FROM Prestamo "
            "WHERE lector_id = ? AND fecha_devolucion IS NULL", (lector_id,)
        ).fetchone()["total"]

    def contar_multas_pendientes(self, lector_id):
        return self.conexion.execute(
            "SELECT COUNT(*) AS total FROM Multa m "
            "JOIN Prestamo p ON p.id = m.prestamo_id "
            "WHERE p.lector_id = ? AND m.pagada = 'no'", (lector_id,)
        ).fetchone()["total"]

    def crear_con_ejemplar(self, prestamo):
        cursor = self.conexion.execute(
            "INSERT INTO Prestamo (ejemplar_id, lector_id, fecha_prestamo, fecha_limite, fecha_devolucion) "
            "VALUES (?, ?, ?, ?, ?)",
            (prestamo.ejemplar_id, prestamo.lector_id, prestamo.fecha_prestamo.isoformat(),
             prestamo.fecha_limite.isoformat(), None),
        )
        self.conexion.execute(
            "UPDATE Ejemplar SET estado = 'prestado' WHERE id = ?", (prestamo.ejemplar_id,)
        )
        self.conexion.commit()
        return self.obtener(cursor.lastrowid)

    def actualizar_estado(self, prestamo_id, datos, fecha_devolucion, monto_multa):
        try:
            self.actualizar_devolucion_y_multa(
                prestamo_id, datos, fecha_devolucion, monto_multa
            )
        except Exception:
            self.conexion.rollback()
            raise

    def obtener_multa(self, prestamo_id):
        return self.conexion.execute(
            "SELECT id, pagada FROM Multa WHERE prestamo_id = ?", (prestamo_id,)
        ).fetchone()

    def actualizar_devolucion_y_multa(self, prestamo_id, datos, fecha_devolucion, monto_multa):
        self.conexion.execute(
            "UPDATE Prestamo SET fecha_prestamo = ?, fecha_limite = ?, fecha_devolucion = ? WHERE id = ?",
            (datos.fecha_prestamo.isoformat(), datos.fecha_limite.isoformat(), fecha_devolucion, prestamo_id),
        )
        if fecha_devolucion is not None:
            self.conexion.execute(
                "UPDATE Ejemplar SET estado = 'disponible' WHERE id = ?", (datos.ejemplar_id,)
            )
            if monto_multa > 0:
                multa = self.obtener_multa(prestamo_id)
                if multa is None:
                    self.conexion.execute(
                        "INSERT INTO Multa (prestamo_id, monto, pagada) VALUES (?, ?, 'no')",
                        (prestamo_id, monto_multa),
                    )
                elif multa["pagada"] == "no":
                    self.conexion.execute(
                        "UPDATE Multa SET monto = ? WHERE id = ?", (monto_multa, multa["id"])
                    )
        self.conexion.commit()

    def listar_atrasados(self):
        return self.conexion.execute(
            "SELECT p.id AS prestamo_id, l.nombre AS lector, li.titulo AS libro, "
            "e.codigo AS codigo_ejemplar, p.fecha_limite, "
            "CAST(julianday(date('now')) - julianday(p.fecha_limite) AS INTEGER) AS dias_atraso "
            "FROM Prestamo p JOIN Lector l ON l.id = p.lector_id "
            "JOIN Ejemplar e ON e.id = p.ejemplar_id JOIN Libro li ON li.id = e.libro_id "
            "WHERE p.fecha_devolucion IS NULL AND date(p.fecha_limite) < date('now') "
            "ORDER BY p.fecha_limite"
        ).fetchall()

    def listar_libros_mas_prestados(self):
        return self.conexion.execute(
            "SELECT li.id AS libro_id, li.titulo, li.ISBN AS isbn, a.nombre_autor, "
            "COUNT(p.id) AS total_prestamos FROM Libro li "
            "JOIN Autor a ON a.id = li.autor_id JOIN Ejemplar e ON e.libro_id = li.id "
            "JOIN Prestamo p ON p.ejemplar_id = e.id "
            "GROUP BY li.id, li.titulo, li.ISBN, a.nombre_autor "
            "ORDER BY total_prestamos DESC, li.titulo LIMIT 10"
        ).fetchall()

    def lector_activo(self, lector_id):
        fila = self.conexion.execute(
            "SELECT activo FROM Lector WHERE id = ?", (lector_id,)
        ).fetchone()
        return fila

from modelos.multa import Multa
from repositorios.base import RepositorioBase


class MultaRepositorio(RepositorioBase):
    tabla = "Multa"
    modelo = Multa
    columnas = {
        "prestamo_id": "prestamo_id",
        "monto": "monto",
        "pagada": "pagada",
    }

    def sincronizar_moras(self, hoy):
        prestamos = self.conexion.execute(
            "SELECT id, fecha_limite FROM Prestamo "
            "WHERE fecha_devolucion IS NULL AND fecha_limite < ?", (hoy.isoformat(),)
        ).fetchall()
        for prestamo in prestamos:
            from datetime import date
            dias = (hoy - date.fromisoformat(prestamo["fecha_limite"])).days
            multa = self.conexion.execute(
                "SELECT id, pagada FROM Multa WHERE prestamo_id = ?", (prestamo["id"],)
            ).fetchone()
            if multa is None:
                self.conexion.execute(
                    "INSERT INTO Multa (prestamo_id, monto, pagada) VALUES (?, ?, 'no')",
                    (prestamo["id"], dias * 5.00),
                )
            elif multa["pagada"] == "no":
                self.conexion.execute(
                    "UPDATE Multa SET monto = ? WHERE id = ?", (dias * 5.00, multa["id"])
                )
        self.conexion.commit()

    def obtener_por_prestamo(self, prestamo_id):
        return self.conexion.execute(
            "SELECT id, pagada FROM Multa WHERE prestamo_id = ?", (prestamo_id,)
        ).fetchone()

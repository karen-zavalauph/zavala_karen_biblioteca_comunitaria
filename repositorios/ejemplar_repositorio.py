from modelos.ejemplar import Ejemplar
from repositorios.base import RepositorioBase


class EjemplarRepositorio(RepositorioBase):
    tabla = "Ejemplar"
    modelo = Ejemplar
    usa_estado = True
    columnas = {
        "libro_id": "libro_id",
        "codigo": "codigo",
        "estado": "estado",
    }

    def obtener_estado_libro(self, registro_id):
        return self.conexion.execute(
            "SELECT activo FROM Libro WHERE id = ?", (registro_id,)
        ).fetchone()

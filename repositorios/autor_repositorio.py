from modelos.autor import Autor
from repositorios.base import RepositorioBase


class AutorRepositorio(RepositorioBase):
    tabla = "Autor"
    modelo = Autor
    usa_estado = True
    columnas = {
        "nombre_autor": "nombre_autor",
    }

    def obtener_estado(self, registro_id):
        return self.conexion.execute(
            "SELECT activo FROM Autor WHERE id = ?", (registro_id,)
        ).fetchone()

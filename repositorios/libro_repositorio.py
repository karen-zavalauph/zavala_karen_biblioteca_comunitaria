from modelos.libro import Libro
from repositorios.base import RepositorioBase

class LibroRepositorio(RepositorioBase):
    tabla= "Libro"
    modelo=Libro
    usa_estado = True
    columnas= {
        "titulo":"titulo",
        "ISBN": "isbn",
        "autor_id": "autor_id",
        "categoria": "categoria",
        "anio": "anio",
        "editorial": "editorial",
    }

    def obtener_estado(self, registro_id):
        return self.conexion.execute(
            "SELECT activo FROM Libro WHERE id = ?", (registro_id,)
        ).fetchone()

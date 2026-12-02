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
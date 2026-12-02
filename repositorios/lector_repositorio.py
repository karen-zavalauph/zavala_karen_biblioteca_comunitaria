from modelos.lector import Lector
from repositorios.base import RepositorioBase


class LectorRepositorio(RepositorioBase):
    tabla = "Lector"
    modelo = Lector
    usa_estado = True
    columnas = {
        "nombre": "nombre",
        "identificacion": "identificacion",
        "telefono": "telefono",
    }
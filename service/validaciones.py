from fastapi import HTTPException

from repositorios.autor_repositorio import AutorRepositorio
from repositorios.ejemplar_repositorio import EjemplarRepositorio


def validar_relacion_activa(conexion, tabla, registro_id, anterior_id=None):
    if tabla not in ("Autor", "Libro"):
        raise ValueError("Relacion no admitida")

    if tabla == "Autor":
        repositorio = AutorRepositorio(conexion)
        registro = repositorio.obtener_estado(registro_id)
    else:
        repositorio = EjemplarRepositorio(conexion)
        registro = repositorio.obtener_estado_libro(registro_id)

    if registro is None:
        raise HTTPException(status_code=404, detail=f"{tabla} no encontrado")
    if not registro["activo"] and registro_id != anterior_id:
        raise HTTPException(status_code=409, detail=f"El registro de {tabla} esta inactivo")

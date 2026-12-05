import sqlite3

from esquemas import EstadoEntrada

from fastapi import HTTPException, status
from fastapi.responses import Response

from modelos.lector import Lector
from repositorios.lector_repositorio import LectorRepositorio
from esquemas import LectorEntrada, LectorRespuesta



class LectorService:
    @staticmethod
    def listar_lectores(conexion: sqlite3.Connection):
        return LectorRepositorio(conexion).listar()

    @staticmethod
    def obtener_lector(lector_id: int, conexion: sqlite3.Connection):
        lector = LectorRepositorio(conexion).obtener(lector_id)
        if lector is None:
            raise HTTPException(status_code=404, detail='Lector no encontrado')
        return lector

    @staticmethod
    def crear_lector(datos: LectorEntrada, conexion: sqlite3.Connection):
        lector = Lector(**datos.model_dump())
        try:
            return LectorRepositorio(conexion).crear(lector)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='Ya existe un lector con esa identificación')

    @staticmethod
    def actualizar_lector(lector_id: int, datos: LectorEntrada, conexion: sqlite3.Connection):
        lector = Lector(**datos.model_dump())
        try:
            actualizado = LectorRepositorio(conexion).actualizar(lector_id, lector)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='Ya existe un lector con esa identificación')
        if actualizado is None:
            raise HTTPException(status_code=404, detail='Lector no encontrado')
        return actualizado

    @staticmethod
    def eliminar_lector(lector_id: int, conexion: sqlite3.Connection):
        try:
            eliminado = LectorRepositorio(conexion).eliminar(lector_id)
        except ValueError as error:
            raise HTTPException(status_code=409, detail=str(error))
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='No se puede eliminar el lector porque tiene préstamos asociados')
        if not eliminado:
            raise HTTPException(status_code=404, detail='Lector no encontrado')
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    @staticmethod
    def cambiar_estado_lector(lector_id: int, datos: EstadoEntrada, conexion: sqlite3.Connection):
        try:
            registro = LectorRepositorio(conexion).cambiar_estado(lector_id, datos.activo)
        except ValueError as error:
            raise HTTPException(status_code=409, detail=str(error))
        if registro is None:
            raise HTTPException(status_code=404, detail='Lector no encontrado')
        return registro

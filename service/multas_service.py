import sqlite3

from fastapi import HTTPException, status
from fastapi.responses import Response

from modelos.multa import Multa
from repositorios.multa_repositorio import MultaRepositorio
from esquemas import MultaEntrada, MultaRespuesta
from datetime import date



class MultaService:
    @staticmethod
    def listar_multas(conexion: sqlite3.Connection):
        repositorio = MultaRepositorio(conexion)
        repositorio.sincronizar_moras(date.today())
        return repositorio.listar()

    @staticmethod
    def obtener_multa(multa_id: int, conexion: sqlite3.Connection):
        multa = MultaRepositorio(conexion).obtener(multa_id)
        if multa is None:
            raise HTTPException(status_code=404, detail='Multa no encontrada')
        return multa

    @staticmethod
    def crear_multa(datos: MultaEntrada, conexion: sqlite3.Connection):
        multa = Multa(**datos.model_dump())
        try:
            return MultaRepositorio(conexion).crear(multa)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='El préstamo no existe o ya tiene una multa')

    @staticmethod
    def actualizar_multa(multa_id: int, datos: MultaEntrada, conexion: sqlite3.Connection):
        multa = Multa(**datos.model_dump())
        try:
            actualizada = MultaRepositorio(conexion).actualizar(multa_id, multa)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='El préstamo no existe o ya tiene una multa')
        if actualizada is None:
            raise HTTPException(status_code=404, detail='Multa no encontrada')
        return actualizada

    @staticmethod
    def eliminar_multa(multa_id: int, conexion: sqlite3.Connection):
        eliminada = MultaRepositorio(conexion).eliminar(multa_id)
        if not eliminada:
            raise HTTPException(status_code=404, detail='Multa no encontrada')
        return Response(status_code=status.HTTP_204_NO_CONTENT)

import sqlite3

from esquemas import EstadoEntrada

from fastapi import HTTPException, status
from fastapi.responses import Response

from repositorios.autor_repositorio import AutorRepositorio
from esquemas import AutorEntrada, AutorRespuesta


class AutorService:
    @staticmethod
    def listar_autor(conexion: sqlite3.Connection):
        return AutorRepositorio(conexion).listar()

    @staticmethod
    def obtener_autor(autor_id: int, conexion: sqlite3.Connection):
        autor = AutorRepositorio(conexion).obtener(autor_id)
        if autor is None:
            raise HTTPException(status_code=404, detail='Autor no encontrado')
        return autor

    @staticmethod
    def crear_autor(datos: AutorEntrada, conexion: sqlite3.Connection):
        autor = AutorEntrada(**datos.model_dump())
        return AutorRepositorio(conexion).crear(autor)

    @staticmethod
    def actualizar_autor(autor_id: int, datos: AutorEntrada, conexion: sqlite3.Connection):
        autor = AutorEntrada(**datos.model_dump())
        actualizado = AutorRepositorio(conexion).actualizar(autor_id, autor)
        if actualizado is None:
            raise HTTPException(status_code=404, detail='Autor no encontrado')
        return actualizado

    @staticmethod
    def eliminar_autor(autor_id: int, conexion: sqlite3.Connection):
        try:
            eliminado = AutorRepositorio(conexion).eliminar(autor_id)
        except ValueError as error:
            raise HTTPException(status_code=409, detail=str(error))
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='No se puede eliminar el autor porque tiene libros asociados')
        if not eliminado:
            raise HTTPException(status_code=404, detail='Autor no encontrado')
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    @staticmethod
    def cambiar_estado_autor(autor_id: int, datos: EstadoEntrada, conexion: sqlite3.Connection):
        try:
            registro = AutorRepositorio(conexion).cambiar_estado(autor_id, datos.activo)
        except ValueError as error:
            raise HTTPException(status_code=409, detail=str(error))
        if registro is None:
            raise HTTPException(status_code=404, detail='Autor no encontrado')
        return registro

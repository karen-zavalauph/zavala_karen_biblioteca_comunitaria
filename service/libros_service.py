from service.validaciones import validar_relacion_activa
import sqlite3

from esquemas import EstadoEntrada

from fastapi import HTTPException, status
from fastapi.responses import Response

from modelos.libro import Libro
from repositorios.libro_repositorio import LibroRepositorio
from esquemas import LibroEntrada, LibroRespuesta


class LibroService:
    @staticmethod
    def listar_libros(conexion: sqlite3.Connection):
        return LibroRepositorio(conexion).listar()

    @staticmethod
    def obtener_libro(libro_id: int, conexion: sqlite3.Connection):
        libro = LibroRepositorio(conexion).obtener(libro_id)
        if libro is None:
            raise HTTPException(status_code=404, detail='Libro no encontrado')
        return libro

    @staticmethod
    def crear_libro(datos: LibroEntrada, conexion: sqlite3.Connection):
        validar_relacion_activa(conexion, 'Autor', datos.autor_id)
        libro = Libro(**datos.model_dump())
        try:
            return LibroRepositorio(conexion).crear(libro)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='El ISBN ya existe o el autor indicado no existe')

    @staticmethod
    def actualizar_libro(libro_id: int, datos: LibroEntrada, conexion: sqlite3.Connection):
        anterior = LibroRepositorio(conexion).obtener(libro_id)
        if anterior is None:
            raise HTTPException(status_code=404, detail='Libro no encontrado')
        validar_relacion_activa(conexion, 'Autor', datos.autor_id, anterior.autor_id)
        libro = Libro(**datos.model_dump())
        try:
            actualizado = LibroRepositorio(conexion).actualizar(libro_id, libro)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='El ISBN ya existe o el autor indicado no existe')
        if actualizado is None:
            raise HTTPException(status_code=404, detail='Libro no encontrado')
        return actualizado

    @staticmethod
    def eliminar_libro(libro_id: int, conexion: sqlite3.Connection):
        try:
            eliminado = LibroRepositorio(conexion).eliminar(libro_id)
        except ValueError as error:
            raise HTTPException(status_code=409, detail=str(error))
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='No se puede eliinar el libro porque tiene ejemplares asociados')
        if not eliminado:
            raise HTTPException(status_code=404, detail='Libro no encontrado')
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    @staticmethod
    def cambiar_estado_libro(libro_id: int, datos: EstadoEntrada, conexion: sqlite3.Connection):
        try:
            registro = LibroRepositorio(conexion).cambiar_estado(libro_id, datos.activo)
        except ValueError as error:
            raise HTTPException(status_code=409, detail=str(error))
        if registro is None:
            raise HTTPException(status_code=404, detail='Libro no encontrado')
        return registro

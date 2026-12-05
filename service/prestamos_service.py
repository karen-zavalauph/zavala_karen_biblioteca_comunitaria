import sqlite3

from fastapi import HTTPException, status
from fastapi.responses import Response

from modelos.prestamo import Prestamo
from repositorios.prestamo_repositorio import PrestamoRepositorio
from esquemas import PrestamoEntrada, PrestamoRespuesta
from datetime import date



class PrestamoService:
    @staticmethod
    def listar_prestamos(conexion: sqlite3.Connection):
        return PrestamoRepositorio(conexion).listar()

    @staticmethod
    def obtener_prestamo(prestamo_id: int, conexion: sqlite3.Connection):
        prestamo = PrestamoRepositorio(conexion).obtener(prestamo_id)
        if prestamo is None:
            raise HTTPException(status_code=404, detail='Préstamo no encontrado')
        return prestamo

    @staticmethod
    def crear_prestamo(datos: PrestamoEntrada, conexion: sqlite3.Connection):
        repositorio = PrestamoRepositorio(conexion)
        if datos.fecha_devolucion is not None:
            raise HTTPException(status_code=400, detail="Un préstamo nuevo no puede tener fecha de devolución")
        lector = repositorio.obtener_lector(datos.lector_id)
        if lector is None:
            raise HTTPException(status_code=404, detail="Lector no encontrado")
        if not lector["activo"]:
            raise HTTPException(status_code=409, detail="El lector esta inactivo")
        ejemplar = repositorio.obtener_ejemplar_para_prestamo(datos.ejemplar_id)
        if ejemplar is None:
            raise HTTPException(status_code=404, detail="Ejemplar no encontrado")
        if not ejemplar["activo"] or not ejemplar["libro_activo"]:
            raise HTTPException(status_code=409, detail="El ejemplar o su libro esta inactivo")
        if ejemplar["estado"] != "disponible":
            raise HTTPException(status_code=409, detail="El ejemplar no está disponible para préstamo")
        if repositorio.ejemplar_tiene_prestamo_activo(datos.ejemplar_id) is not None:
            raise HTTPException(status_code=409, detail="El ejemplar ya tiene un préstamo activo")
        if repositorio.contar_prestamos_activos(datos.lector_id) >= 3:
            raise HTTPException(status_code=409, detail="El lector ya tiene el máximo de 3 préstamos activos")
        if repositorio.contar_multas_pendientes(datos.lector_id) > 0:
            raise HTTPException(status_code=409, detail="El lector tiene multas pendientes de pago")
        prestamo = Prestamo(**datos.model_dump(mode="json"))
        try:
            return repositorio.crear_con_ejemplar(prestamo)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail="No se pudo registrar el préstamo por una restricción de datos")

    @staticmethod
    def actualizar_prestamo(prestamo_id: int, datos: PrestamoEntrada, conexion: sqlite3.Connection):
        repositorio = PrestamoRepositorio(conexion)
        actual = repositorio.obtener(prestamo_id)
        if actual is None:
            raise HTTPException(status_code=404, detail="Préstamo no encontrado")
        if actual.fecha_devolucion is not None:
            raise HTTPException(status_code=409, detail="El préstamo ya fue devuelto")
        if datos.ejemplar_id != actual.ejemplar_id or datos.lector_id != actual.lector_id:
            raise HTTPException(status_code=400, detail="No se puede cambiar el lector ni el ejemplar del préstamo")
        if datos.fecha_devolucion is not None and datos.fecha_devolucion != date.today():
            raise HTTPException(status_code=400, detail="La fecha de devolución debe ser la fecha actual")
        fecha_devolucion = datos.fecha_devolucion.isoformat() if datos.fecha_devolucion else None
        dias_tarde = (datos.fecha_devolucion - datos.fecha_limite).days if datos.fecha_devolucion else 0
        try:
            repositorio.actualizar_estado(prestamo_id, datos, fecha_devolucion, max(dias_tarde, 0) * 5.00)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail="No se pudo actualizar el préstamo por una restricción de datos")
        return repositorio.obtener(prestamo_id)

    @staticmethod
    def eliminar_prestamo(prestamo_id: int, conexion: sqlite3.Connection):
        try:
            eliminado = PrestamoRepositorio(conexion).eliminar(prestamo_id)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail='No se puede eliminar el préstamo porque tiene una multa asociada')
        if not eliminado:
            raise HTTPException(status_code=404, detail='Préstamo no encontrado')
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    @staticmethod
    def listar_prestamos_atrasados(conexion: sqlite3.Connection):
        return [dict(fila) for fila in PrestamoRepositorio(conexion).listar_atrasados()]

    @staticmethod
    def listar_libros_mas_prestados(conexion: sqlite3.Connection):
        return [dict(fila) for fila in PrestamoRepositorio(conexion).listar_libros_mas_prestados()]

import sqlite3

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response

from database import get_db
from modelos.prestamo import Prestamo
from repositorios.prestamo_repositorio import PrestamoRepositorio
from esquemas import PrestamoEntrada, PrestamoRespuesta
from datetime import date

from service.prestamos_service import PrestamoService

router = APIRouter(prefix="/prestamos", tags=["Préstamos"])


@router.get("/", response_model=list[PrestamoRespuesta])
def listar_prestamos(conexion: sqlite3.Connection = Depends(get_db)):
    return PrestamoService.listar_prestamos(conexion=conexion)



@router.get("/atrasados", tags=["Reportes"])
def listar_prestamos_atrasados(
    conexion: sqlite3.Connection = Depends(get_db),
):
    return PrestamoService.listar_prestamos_atrasados(conexion=conexion)


@router.get("/{prestamo_id}", response_model=PrestamoRespuesta)
def obtener_prestamo(
    prestamo_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return PrestamoService.obtener_prestamo(prestamo_id, conexion=conexion)


@router.post(
    "/",
    response_model=PrestamoRespuesta,
    status_code=status.HTTP_201_CREATED,
)
def crear_prestamo(
    datos: PrestamoEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return PrestamoService.crear_prestamo(datos, conexion=conexion)


@router.put("/{prestamo_id}", response_model=PrestamoRespuesta)
def actualizar_prestamo(
    prestamo_id: int,
    datos: PrestamoEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return PrestamoService.actualizar_prestamo(prestamo_id, datos, conexion=conexion)


@router.delete(
    "/{prestamo_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def eliminar_prestamo(
    prestamo_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return PrestamoService.eliminar_prestamo(prestamo_id, conexion=conexion)







@router.get("/mas-prestados", tags=["Reportes"])
def listar_libros_mas_prestados(
    conexion: sqlite3.Connection = Depends(get_db),
):
    return PrestamoService.listar_libros_mas_prestados(conexion=conexion)

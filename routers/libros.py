import sqlite3

from esquemas import EstadoEntrada

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response

from database import get_db
from modelos.libro import Libro
from repositorios.libro_repositorio import LibroRepositorio
from esquemas import LibroEntrada, LibroRespuesta

from service.libros_service import LibroService

router= APIRouter(prefix="/libros", tags=["Libros"])

@router.get("/", response_model=list[LibroRespuesta])
def listar_libros(conexion: sqlite3.Connection= Depends(get_db)):
    return LibroService.listar_libros(conexion=conexion)


@router.get ("/{libro_id}", response_model=LibroRespuesta)
def obtener_libro(
    libro_id:int,
    conexion:sqlite3.Connection=Depends(get_db),
):
    return LibroService.obtener_libro(libro_id, conexion=conexion)


@router.post(
    "/",
    response_model=LibroRespuesta,
    status_code=status.HTTP_201_CREATED,
)
def crear_libro(
    datos:LibroEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return LibroService.crear_libro(datos, conexion=conexion)



@router.put("/{libro_id}", response_model=LibroRespuesta)
def actualizar_libro(
    libro_id:int,
    datos:LibroEntrada,
    conexion:sqlite3.Connection=Depends(get_db),
):
    return LibroService.actualizar_libro(libro_id, datos, conexion=conexion)


@router.delete("/{libro_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_libro(
    libro_id:int,
    conexion: sqlite3.Connection=Depends(get_db),

):
    return LibroService.eliminar_libro(libro_id, conexion=conexion)

@router.patch("/{libro_id}/estado", response_model=LibroRespuesta)
def cambiar_estado_libro(
    libro_id: int,
    datos: EstadoEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return LibroService.cambiar_estado_libro(libro_id, datos, conexion=conexion)

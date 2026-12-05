import sqlite3

from esquemas import EstadoEntrada

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response

from database import get_db
from modelos.ejemplar import Ejemplar
from repositorios.ejemplar_repositorio import EjemplarRepositorio
from esquemas import EjemplarEntrada, EjemplarRespuesta


from service.ejemplares_service import EjemplarService

router = APIRouter(prefix="/ejemplares", tags=["Ejemplares"])


@router.get("/", response_model=list[EjemplarRespuesta])
def listar_ejemplares(conexion: sqlite3.Connection = Depends(get_db)):
    return EjemplarService.listar_ejemplares(conexion=conexion)


@router.get("/{ejemplar_id}", response_model=EjemplarRespuesta)
def obtener_ejemplar(
    ejemplar_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return EjemplarService.obtener_ejemplar(ejemplar_id, conexion=conexion)


@router.post(
    "/",
    response_model=EjemplarRespuesta,
    status_code=status.HTTP_201_CREATED,
)
def crear_ejemplar(
    datos: EjemplarEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return EjemplarService.crear_ejemplar(datos, conexion=conexion)


@router.put("/{ejemplar_id}", response_model=EjemplarRespuesta)
def actualizar_ejemplar(
    ejemplar_id: int,
    datos: EjemplarEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return EjemplarService.actualizar_ejemplar(ejemplar_id, datos, conexion=conexion)


@router.delete(
    "/{ejemplar_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def eliminar_ejemplar(
    ejemplar_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return EjemplarService.eliminar_ejemplar(ejemplar_id, conexion=conexion)

@router.patch("/{ejemplar_id}/estado", response_model=EjemplarRespuesta)
def cambiar_estado_ejemplar(
    ejemplar_id: int,
    datos: EstadoEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return EjemplarService.cambiar_estado_ejemplar(ejemplar_id, datos, conexion=conexion)

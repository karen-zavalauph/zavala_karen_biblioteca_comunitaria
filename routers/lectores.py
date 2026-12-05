import sqlite3

from esquemas import EstadoEntrada

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response

from database import get_db
from modelos.lector import Lector
from repositorios.lector_repositorio import LectorRepositorio
from esquemas import LectorEntrada, LectorRespuesta


from service.lectores_service import LectorService

router = APIRouter(prefix="/lectores", tags=["Lectores"])


@router.get("/", response_model=list[LectorRespuesta])
def listar_lectores(conexion: sqlite3.Connection = Depends(get_db)):
    return LectorService.listar_lectores(conexion=conexion)


@router.get("/{lector_id}", response_model=LectorRespuesta)
def obtener_lector(
    lector_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return LectorService.obtener_lector(lector_id, conexion=conexion)


@router.post(
    "/",
    response_model=LectorRespuesta,
    status_code=status.HTTP_201_CREATED,
)
def crear_lector(
    datos: LectorEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return LectorService.crear_lector(datos, conexion=conexion)


@router.put("/{lector_id}", response_model=LectorRespuesta)
def actualizar_lector(
    lector_id: int,
    datos: LectorEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return LectorService.actualizar_lector(lector_id, datos, conexion=conexion)


@router.delete("/{lector_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_lector(
    lector_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return LectorService.eliminar_lector(lector_id, conexion=conexion)

@router.patch("/{lector_id}/estado", response_model=LectorRespuesta)
def cambiar_estado_lector(
    lector_id: int,
    datos: EstadoEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return LectorService.cambiar_estado_lector(lector_id, datos, conexion=conexion)

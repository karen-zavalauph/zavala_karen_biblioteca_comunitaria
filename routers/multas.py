import sqlite3

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response

from database import get_db
from modelos.multa import Multa
from repositorios.multa_repositorio import MultaRepositorio
from esquemas import MultaEntrada, MultaRespuesta
from datetime import date


from service.multas_service import MultaService

router = APIRouter(prefix="/multas", tags=["Multas"])


@router.get("/", response_model=list[MultaRespuesta])
def listar_multas(conexion: sqlite3.Connection = Depends(get_db)):
    return MultaService.listar_multas(conexion=conexion)


@router.get("/{multa_id}", response_model=MultaRespuesta)
def obtener_multa(
    multa_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return MultaService.obtener_multa(multa_id, conexion=conexion)


@router.post(
    "/",
    response_model=MultaRespuesta,
    status_code=status.HTTP_201_CREATED,
)
def crear_multa(
    datos: MultaEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return MultaService.crear_multa(datos, conexion=conexion)


@router.put("/{multa_id}", response_model=MultaRespuesta)
def actualizar_multa(
    multa_id: int,
    datos: MultaEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return MultaService.actualizar_multa(multa_id, datos, conexion=conexion)


@router.delete("/{multa_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_multa(
    multa_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return MultaService.eliminar_multa(multa_id, conexion=conexion)

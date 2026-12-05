import sqlite3

from esquemas import EstadoEntrada

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response

from database import get_db
from repositorios.autor_repositorio import AutorRepositorio
from esquemas import AutorEntrada, AutorRespuesta

from service.autores_service import AutorService

router = APIRouter(prefix="/autores", tags=["Autores"])


@router.get("/", response_model=list[AutorRespuesta])
def listar_autor(conexion: sqlite3.Connection= Depends(get_db)):
    return AutorService.listar_autor(conexion=conexion)



@router.get("/{autor_id}", response_model=AutorRespuesta)
def obtener_autor(
    autor_id:int,
    conexion: sqlite3.Connection= Depends(get_db),
):
    return AutorService.obtener_autor(autor_id, conexion=conexion)




@router.post(
    "/",
    response_model=AutorRespuesta,
    status_code=status.HTTP_201_CREATED,
)

def crear_autor(
    datos:AutorEntrada,
    conexion: sqlite3.Connection=Depends(get_db),
):
    return AutorService.crear_autor(datos, conexion=conexion)



@router.put("/{autor_id}", response_model=AutorRespuesta)
def actualizar_autor(
    autor_id: int,
    datos: AutorEntrada,
    conexion: sqlite3.Connection=Depends(get_db),
):
    return AutorService.actualizar_autor(autor_id, datos, conexion=conexion)


@router.delete("/{autor_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_autor(
    autor_id: int,
    conexion:sqlite3.Connection=Depends(get_db),
):
    return AutorService.eliminar_autor(autor_id, conexion=conexion)

@router.patch("/{autor_id}/estado", response_model=AutorRespuesta)
def cambiar_estado_autor(
    autor_id: int,
    datos: EstadoEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return AutorService.cambiar_estado_autor(autor_id, datos, conexion=conexion)

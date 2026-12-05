import sqlite3


from fastapi import APIRouter, Depends, HTTPException, status

from database import get_db
from modelos.usuario import Usuario
from repositorios.usuario_repositorio import UsuarioRepositorio
from esquemas import UsuarioEntrada, UsuarioRespuesta, LoginEntrada

from service.usuarios_service import UsuarioService

router = APIRouter(prefix="/usuarios", tags=["Usuarios"])


@router.post("/", response_model=UsuarioRespuesta, status_code=status.HTTP_201_CREATED)
def crear_usuario(
    datos: UsuarioEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return UsuarioService.crear_usuario(datos, conexion=conexion)


@router.post("/login")
def iniciar_sesion(
    datos: LoginEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    return UsuarioService.iniciar_sesion(datos, conexion=conexion)


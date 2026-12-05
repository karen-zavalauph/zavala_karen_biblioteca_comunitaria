import sqlite3


from fastapi import HTTPException, status
from pwdlib import PasswordHash

from modelos.usuario import Usuario
from repositorios.usuario_repositorio import UsuarioRepositorio
from esquemas import UsuarioEntrada, UsuarioRespuesta, LoginEntrada
from utilidades.token import crear_token

password_hash = PasswordHash.recommended()


class UsuarioService:
    @staticmethod
    def crear_usuario(datos: UsuarioEntrada, conexion: sqlite3.Connection):
        hash_guardado = password_hash.hash(datos.contrasena)
        usuario = Usuario(nombre_usuario=datos.nombre_usuario, password_hash=hash_guardado)
        try:
            return UsuarioRepositorio(conexion).crear(usuario)
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='El nombre de usuario ya está registrado')

    @staticmethod
    def iniciar_sesion(datos: LoginEntrada, conexion: sqlite3.Connection):
        fila = UsuarioRepositorio(conexion).obtener_por_nombre(datos.nombre_usuario)
        if fila is None or not password_hash.verify(datos.contrasena, fila['password_hash']):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Nombre de usuario o contraseña incorrectos')
        token = crear_token(fila['id'], fila['nombre_usuario'])
        return {'access_token': token, 'token_type': 'bearer'}

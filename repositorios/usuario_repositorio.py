from modelos.usuario import Usuario
from repositorios.base import RepositorioBase


class UsuarioRepositorio(RepositorioBase):
    tabla= "Usuario"
    modelo = Usuario
    columnas = {
        "nombre_usuario": "nombre_usuario",
        "password_hash": "password_hash",
    }

    def obtener_por_nombre(self, nombre_usuario):
        return self.conexion.execute(
            "SELECT id, nombre_usuario, password_hash FROM Usuario WHERE nombre_usuario = ?",
            (nombre_usuario,),
        ).fetchone()

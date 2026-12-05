from datetime import datetime, timedelta, timezone

import jwt

from seguridad import ALGORITMO, CLAVE_SECRETA

DURACION_TOKEN_MINUTOS = 30


def crear_token(usuario_id: int, nombre_usuario: str) -> str:
    ahora = datetime.now(timezone.utc)
    expira = ahora + timedelta(minutes=DURACION_TOKEN_MINUTOS)
    return jwt.encode(
        {
            "sub": str(usuario_id),
            "nombre_usuario": nombre_usuario,
            "exp": expira,
        },
        CLAVE_SECRETA,
        algorithm=ALGORITMO,
    )

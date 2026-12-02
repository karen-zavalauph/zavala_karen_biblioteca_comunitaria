from fastapi import HTTPException


def validar_relacion_activa(conexion, tabla, registro_id, anterior_id=None):
    # Los nombres de tabla los proporcionan exclusivamente los routers.
    if tabla not in ("Autor", "Libro"):
        raise ValueError("Relacion no admitida")
    registro = conexion.execute(
        f"SELECT activo FROM {tabla} WHERE id = ?", (registro_id,)
    ).fetchone()
    if registro is None:
        raise HTTPException(status_code=404, detail=f"{tabla} no encontrado")
    if not registro["activo"] and registro_id != anterior_id:
        raise HTTPException(status_code=409, detail=f"El registro de {tabla} esta inactivo")

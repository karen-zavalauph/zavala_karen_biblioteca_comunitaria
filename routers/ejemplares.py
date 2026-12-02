from repositorios.relaciones import validar_relacion_activa
import sqlite3

from esquemas import EstadoEntrada

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response

from database import get_db
from modelos.ejemplar import Ejemplar
from repositorios.ejemplar_repositorio import EjemplarRepositorio
from esquemas import EjemplarEntrada, EjemplarRespuesta


router = APIRouter(prefix="/ejemplares", tags=["Ejemplares"])


@router.get("/", response_model=list[EjemplarRespuesta])
def listar_ejemplares(conexion: sqlite3.Connection = Depends(get_db)):
    return EjemplarRepositorio(conexion).listar()


@router.get("/{ejemplar_id}", response_model=EjemplarRespuesta)
def obtener_ejemplar(
    ejemplar_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    ejemplar = EjemplarRepositorio(conexion).obtener(ejemplar_id)
    if ejemplar is None:
        raise HTTPException(status_code=404, detail="Ejemplar no encontrado")
    return ejemplar


@router.post(
    "/",
    response_model=EjemplarRespuesta,
    status_code=status.HTTP_201_CREATED,
)
def crear_ejemplar(
    datos: EjemplarEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    validar_relacion_activa(conexion, "Libro", datos.libro_id)
    ejemplar = Ejemplar(**datos.model_dump(mode="json"))
    try:
        return EjemplarRepositorio(conexion).crear(ejemplar)
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="El libro no existe o el código del ejemplar ya está registrado",
        )


@router.put("/{ejemplar_id}", response_model=EjemplarRespuesta)
def actualizar_ejemplar(
    ejemplar_id: int,
    datos: EjemplarEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    anterior = EjemplarRepositorio(conexion).obtener(ejemplar_id)
    if anterior is None:
        raise HTTPException(status_code=404, detail="Ejemplar no encontrado")
    validar_relacion_activa(conexion, "Libro", datos.libro_id, anterior.libro_id)
    ejemplar = Ejemplar(**datos.model_dump(mode="json"))
    try:
        actualizado = EjemplarRepositorio(conexion).actualizar(
            ejemplar_id, ejemplar
        )
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="El libro no existe o el código del ejemplar ya está registrado",
        )

    if actualizado is None:
        raise HTTPException(status_code=404, detail="Ejemplar no encontrado")
    return actualizado


@router.delete(
    "/{ejemplar_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def eliminar_ejemplar(
    ejemplar_id: int,
    conexion: sqlite3.Connection = Depends(get_db),
):
    try:
        eliminado = EjemplarRepositorio(conexion).eliminar(ejemplar_id)
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="No se puede eliminar el ejemplar porque tiene préstamos asociados",
        )

    if not eliminado:
        raise HTTPException(status_code=404, detail="Ejemplar no encontrado")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.patch("/{ejemplar_id}/estado", response_model=EjemplarRespuesta)
def cambiar_estado_ejemplar(
    ejemplar_id: int,
    datos: EstadoEntrada,
    conexion: sqlite3.Connection = Depends(get_db),
):
    try:
        registro = EjemplarRepositorio(conexion).cambiar_estado(ejemplar_id, datos.activo)
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))
    if registro is None:
        raise HTTPException(status_code=404, detail="Ejemplar no encontrado")
    return registro

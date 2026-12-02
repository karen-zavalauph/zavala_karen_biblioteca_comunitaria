import sqlite3
import unittest
from pathlib import Path

from migraciones import aplicar_migraciones
from modelos.autor import Autor
from modelos.libro import Libro
from modelos.ejemplar import Ejemplar
from modelos.lector import Lector
from repositorios.autor_repositorio import AutorRepositorio
from repositorios.libro_repositorio import LibroRepositorio
from repositorios.ejemplar_repositorio import EjemplarRepositorio
from repositorios.lector_repositorio import LectorRepositorio
from repositorios.relaciones import validar_relacion_activa
from routers.prestamos import crear_prestamo
from esquemas import PrestamoEntrada
from fastapi import HTTPException


class DesactivacionTests(unittest.TestCase):
    def setUp(self):
        self.conexion = sqlite3.connect(":memory:")
        self.conexion.row_factory = sqlite3.Row
        self.conexion.execute("PRAGMA foreign_keys = ON")
        sql = Path("crear_bd.sql").read_text().split("INSERT INTO")[0]
        self.conexion.executescript(sql + "COMMIT;")
        self.conexion.execute("INSERT INTO Autor (nombre_autor) VALUES ('Autor existente')")
        self.conexion.commit()
        aplicar_migraciones(self.conexion)
        self.autores = AutorRepositorio(self.conexion)
        self.libros = LibroRepositorio(self.conexion)
        self.ejemplares = EjemplarRepositorio(self.conexion)
        self.lectores = LectorRepositorio(self.conexion)
        self.libro = self.libros.crear(Libro("Libro", "ISBN", 1, "Novela", 2026, "Editorial"))
        self.ejemplar = self.ejemplares.crear(Ejemplar(self.libro.id, "EJ-1", "disponible"))
        self.lector = self.lectores.crear(Lector("Lector", "ID-1", "9999"))

    def tearDown(self):
        self.conexion.close()

    def test_migracion_conserva_registros_y_es_repetible(self):
        aplicar_migraciones(self.conexion)
        self.assertEqual(self.autores.obtener(1).nombre_autor, "Autor existente")
        self.assertTrue(self.autores.obtener(1).activo)

    def test_migracion_fallida_revierte_todos_los_cambios(self):
        conexion = sqlite3.connect(":memory:")
        conexion.execute("CREATE TABLE Autor (id INTEGER PRIMARY KEY, nombre_autor TEXT)")
        with self.assertRaises(RuntimeError):
            aplicar_migraciones(conexion)
        columnas = conexion.execute("PRAGMA table_info(Autor)").fetchall()
        self.assertNotIn("activo", [columna[1] for columna in columnas])
        conexion.close()

    def test_desactivar_y_reactivar_conserva_relaciones(self):
        self.autores.cambiar_estado(1, False)
        self.assertFalse(self.autores.obtener(1).activo)
        self.assertEqual(self.libros.obtener(self.libro.id).autor_id, 1)
        self.assertTrue(self.autores.cambiar_estado(1, True).activo)

    def test_editar_no_reactiva_un_registro_archivado(self):
        self.libros.cambiar_estado(self.libro.id, False)
        self.libros.actualizar(self.libro.id, Libro("Editado", "ISBN", 1, "Novela", 2026, "Editorial"))
        self.assertFalse(self.libros.obtener(self.libro.id).activo)

    def test_delete_compatible_desactiva_sin_borrar(self):
        self.autores.eliminar(1)
        self.assertIsNotNone(self.autores.obtener(1))
        self.assertFalse(self.autores.obtener(1).activo)

    def test_prestamos_pendientes_impiden_archivar_recursos(self):
        datos = PrestamoEntrada(ejemplar_id=self.ejemplar.id, lector_id=self.lector.id, fecha_prestamo="2026-12-01", fecha_limite="2026-12-10")
        crear_prestamo(datos, self.conexion)
        for repositorio, registro_id in [(self.libros, self.libro.id), (self.ejemplares, self.ejemplar.id), (self.lectores, self.lector.id)]:
            with self.subTest(tabla=repositorio.tabla):
                with self.assertRaises(ValueError):
                    repositorio.cambiar_estado(registro_id, False)
                self.assertTrue(repositorio.obtener(registro_id).activo)

    def test_lector_inactivo_no_puede_recibir_prestamos(self):
        self.lectores.cambiar_estado(self.lector.id, False)
        datos = PrestamoEntrada(ejemplar_id=self.ejemplar.id, lector_id=self.lector.id, fecha_prestamo="2026-12-01", fecha_limite="2026-12-10")
        with self.assertRaises(HTTPException) as error:
            crear_prestamo(datos, self.conexion)
        self.assertEqual(error.exception.status_code, 409)

    def test_libro_inactivo_no_puede_prestarse(self):
        self.libros.cambiar_estado(self.libro.id, False)
        datos = PrestamoEntrada(ejemplar_id=self.ejemplar.id, lector_id=self.lector.id, fecha_prestamo="2026-12-01", fecha_limite="2026-12-10")
        with self.assertRaises(HTTPException) as error:
            crear_prestamo(datos, self.conexion)
        self.assertEqual(error.exception.status_code, 409)

    def test_relacion_inactiva_solo_se_conserva_en_edicion(self):
        self.autores.cambiar_estado(1, False)
        with self.assertRaises(HTTPException):
            validar_relacion_activa(self.conexion, "Autor", 1)
        validar_relacion_activa(self.conexion, "Autor", 1, anterior_id=1)


if __name__ == "__main__":
    unittest.main()

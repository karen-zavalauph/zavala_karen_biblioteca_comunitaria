"""Migraciones incrementales para la base SQLite existente."""

TABLAS_CON_ESTADO = ("Autor", "Libro", "Ejemplar", "Lector")


def aplicar_migraciones(conexion):
    # SQLite conserva los registros existentes; todos comienzan activos.
    with conexion:
        if not conexion.in_transaction:
            conexion.execute("BEGIN")
        for tabla in TABLAS_CON_ESTADO:
            columnas = conexion.execute(f"PRAGMA table_info({tabla})").fetchall()
            if not columnas:
                raise RuntimeError(f"No existe la tabla {tabla} en la base de datos")
            if "activo" not in [columna[1] for columna in columnas]:
                conexion.execute(
                    f"ALTER TABLE {tabla} ADD COLUMN activo INTEGER NOT NULL "
                    "DEFAULT 1 CHECK (activo IN (0, 1))"
                )

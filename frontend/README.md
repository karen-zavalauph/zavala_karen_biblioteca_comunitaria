# Interfaz de Biblioteca Comunitaria

HTML, CSS y JavaScript nativos del navegador. No requiere Node, paquetes npm, frameworks ni compilación. FastAPI sirve las páginas y archivos estáticos desde `/frontend`.

## Páginas y navegación

- `login.html`: acceso a la biblioteca.
- `dashboard.html`: Inicio, Autores, Libros, Ejemplares, Lectores, Préstamos y Multas.
- La barra superior mantiene la sección seleccionada en amarillo. El fragmento de la URL conserva la sección al recargar y permite usar Atrás/Adelante.
- El logo muestra únicamente el monograma UPH del vector original.

## Dashboard

Inicio muestra una dona de disponibilidad, préstamos por mes durante los últimos seis meses, las cinco categorías con más libros activos y una tabla de indicadores. Los cálculos usan las respuestas reales de la API; no hay datos simulados.

`js/estadisticas.js` contiene los cálculos puros. `js/graficas.js` dibuja los gráficos con HTML y CSS. `js/indicadores.js` obtiene los datos y actualiza Inicio. Los registros inactivos y los ejemplares de libros inactivos no se cuentan como recursos disponibles. Los préstamos y multas históricos se mantienen en las métricas.

## CRUD dentro de la página

Los listados muestran búsqueda, filtro de estado y un botón para abrir el alta. Editar abre el mismo formulario con los datos del registro. Los formularios y la confirmación de estado usan `<dialog>` nativo, sin `window.prompt` ni `window.confirm`.

`js/crud.js` comparte la carga, búsqueda, formularios y cambio de estado. Los módulos `autores.js`, `libros.js`, `ejemplares.js` y `lectores.js` definen sus campos y columnas. `dialogos.js`, `selectores.js` y `api.js` gestionan esas responsabilidades. Préstamos mantiene su registro y devolución; Multas conserva el pago.

Los errores aparecen dentro del formulario, los botones se bloquean durante el guardado y los controles de guardar/cancelar permanecen visibles en móvil. Escape cierra una ventana que no esté guardando. Las tablas permiten desplazamiento horizontal sin desbordar la página.

## Estados e historial

Autores, libros, ejemplares y lectores se desactivan con `PATCH /{recurso}/{id}/estado`, enviando `{"activo": false}`. Reactivar usa `true`. Los endpoints DELETE anteriores de esos cuatro recursos también desactivan; no borran filas ni relaciones.

El estado se guarda en SQLite. No se permite desactivar lectores, ejemplares o libros con préstamos pendientes de devolución. Los recursos inactivos no se ofrecen para nuevas operaciones; las referencias existentes siguen visibles en el historial.

Al iniciar FastAPI, `migraciones.aplicar_migraciones` agrega la columna `activo` si falta. Todos los registros existentes comienzan activos. La migración es transaccional y se puede ejecutar varias veces. Conviene conservar una copia de la base de datos antes de actualizar un entorno existente.

## Estilos y ejecución

`style.css` importa los archivos de `css/`: base, acceso, panel, formularios, tablas, devolución, navegación, CRUD y estadísticas. La paleta usa morado `#1F1760` y amarillo `#F6C500`.

Desde la raíz del proyecto:

```bash
.venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Abre `http://localhost:8000`. Los cambios de frontend requieren recargar el navegador; los cambios de Python requieren reiniciar el servidor.

## Pruebas de persistencia

Desde la raíz, sin dependencias adicionales:

```bash
.venv/bin/python -m unittest discover -s tests -v
```

Las pruebas usan SQLite en memoria y verifican migración, conservación del historial, reactivación y restricciones de préstamos, sin modificar la base local.

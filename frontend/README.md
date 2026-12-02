# Interfaz de Biblioteca Comunitaria

HTML, CSS y JavaScript nativos del navegador. No requiere Node, paquetes npm ni compilación. FastAPI sirve las páginas y los archivos estáticos desde `/frontend`.

## Páginas

- `login.html`: acceso a la biblioteca.
- `dashboard.html`: Inicio, Autores, Libros, Ejemplares, Lectores, Préstamos y Multas.

## Estilos

`style.css` importa los archivos de `css/`: base y colores, acceso, navegación y panel, formularios, tablas y ventana de devolución. La paleta usa el morado `#1F1760` y el amarillo `#F6C500` de la referencia. `logo-uph.svg` conserva el dibujo original con letras moradas para superficies claras.

## Scripts

`app.js` carga el acceso y `dashboard.js` inicia el panel mediante módulos ES nativos. En `js/` cada sección tiene su archivo. `contexto.js` comparte las referencias del DOM y el estado; `indicadores.js`, `navegacion.js`, `sesion.js` y `devolucion.js` contienen esas responsabilidades.

Los módulos conservan los endpoints y las acciones del proyecto. Las tablas permiten desplazamiento horizontal en pantallas pequeñas. La navegación identifica la sección activa y los controles admiten acceso con teclado.

## Vista local

Con el servidor iniciado, abre `http://localhost:8000`. Recarga la página para ver los cambios del frontend; no es necesario reiniciar FastAPI.

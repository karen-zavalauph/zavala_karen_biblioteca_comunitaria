import { estado } from "./contexto.js";
import { solicitar } from "./api.js";
import { confirmarAccion, marcarGuardando } from "./dialogos.js";
import { actualizarSelectores } from "./selectores.js";

// Comportamiento compartido por los cuatro listados. Cada modulo define sus campos.
export function crearCrud(configuracion) {
    const { singular, plural, propiedad, campos, columnas, nombre, etiqueta } = configuracion;
    const tabla = document.getElementById(`tabla-${plural}`);
    const formulario = document.getElementById(`formulario-${singular}`);
    const dialogo = document.getElementById(`modal-${singular}`);
    const titulo = document.getElementById(`titulo-modal-${singular}`);
    const mensajeFormulario = document.getElementById(`mensaje-formulario-${singular}`);
    const mensaje = document.getElementById(configuracion.mensaje);
    const buscar = document.getElementById(`buscar-${singular}`);
    const filtro = document.getElementById(`filtrar-${singular}`);
    const guardar = formulario.querySelector('[type="submit"]');
    let editando = null;
    let cambiandoEstado = false;

    function mostrar() {
        const busqueda = buscar.value.trim().toLocaleLowerCase("es");
        const registros = estado[propiedad].filter(registro => {
            const coincideEstado = filtro.value === "todos" || (filtro.value === "activos" ? registro.activo : !registro.activo);
            return coincideEstado && configuracion.busqueda(registro).toLocaleLowerCase("es").includes(busqueda);
        });
        if (configuracion.ordenar) {
    registros.sort(configuracion.ordenar);

    if (configuracion.ordenar) {
    registros.sort(configuracion.ordenar);
}
}
        tabla.replaceChildren();
        let grupoAnterior = null;
        for (const registro of registros) {

                if (configuracion.agruparPor) {
        const grupo = configuracion.agruparPor(registro);

        if (grupo !== grupoAnterior) {
            const filaGrupo = document.createElement("tr");
            filaGrupo.className = "fila-grupo-categoria";

            const celdaGrupo = document.createElement("td");
            celdaGrupo.colSpan =
                tabla.closest("table").querySelectorAll("th").length;
            celdaGrupo.textContent = grupo;

            filaGrupo.appendChild(celdaGrupo);
            tabla.appendChild(filaGrupo);
            grupoAnterior = grupo;
        }
    }
            const fila = document.createElement("tr");
            for (const valor of columnas(registro)) {
                const celda = document.createElement("td");
                if (valor instanceof Node) celda.appendChild(valor);
                else celda.textContent = valor;
                fila.appendChild(celda);
            }
            const estadoCelda = document.createElement("td");
            const insignia = document.createElement("span");
            insignia.className = registro.activo ? "insignia activo" : "insignia inactivo";
            insignia.textContent = registro.activo ? "Activo" : "Inactivo";
            estadoCelda.appendChild(insignia);
            const acciones = document.createElement("td");
            const editar = document.createElement("button");
            editar.type = "button";
            editar.className = `editar-${singular}`;
            editar.textContent = "Editar";
            editar.dataset.id = registro.id;
            editar.setAttribute("aria-label", `Editar ${etiqueta(registro)}`);
            const cambiarEstado = document.createElement("button");
            cambiarEstado.type = "button";
            cambiarEstado.className = "cambiar-estado";
            cambiarEstado.dataset.id = registro.id;
            cambiarEstado.textContent = registro.activo ? "Desactivar" : "Reactivar";
            cambiarEstado.setAttribute("aria-label", `${cambiarEstado.textContent} ${etiqueta(registro)}`);
            acciones.append(editar, cambiarEstado);
            fila.append(estadoCelda, acciones);
            tabla.appendChild(fila);
        }
        if (!registros.length) {
            const fila = document.createElement("tr");
            const celda = document.createElement("td");
            celda.colSpan = tabla.closest("table").querySelectorAll("th").length;
            celda.className = "lista-vacia";
            celda.textContent = "No hay registros que coincidan con estos filtros.";
            fila.appendChild(celda);
            tabla.appendChild(fila);
        }
    }

    async function cargar() {
        try {
            estado[propiedad] = await solicitar(`/${plural}/`);
            mostrar();
        } catch (error) {
            mensaje.textContent = error.message;
            throw error;
        }
    }

    function abrir(registro = null) {
        if (registro && configuracion.puedeEditar && !configuracion.puedeEditar(registro)) {
            mensaje.textContent = "No se edita un ejemplar prestado. Registra primero su devolución.";
            return;
        }
        editando = registro;
        formulario.reset();
        mensajeFormulario.textContent = "";
        actualizarSelectores(registro || {});
        titulo.textContent = registro ? `Editar ${nombre}` : configuracion.nuevo;
        guardar.textContent = registro ? "Guardar cambios" : configuracion.nuevo;
        for (const campo of campos) {
            const input = document.getElementById(campo.id);
            if (registro) input.value = registro[campo.clave];
        }
        dialogo.showModal();
    }

    document.querySelector(`[data-nuevo="${singular}"]`).addEventListener("click", () => abrir());
    
    function mostrarSinMoverPagina() {
    const posicionX = window.scrollX;
    const posicionY = window.scrollY;

    mostrar();

    requestAnimationFrame(() => {
        window.scrollTo(posicionX, posicionY);
    });
}

buscar.addEventListener("input", mostrarSinMoverPagina);
filtro.addEventListener("change", mostrarSinMoverPagina);

    dialogo.addEventListener("close", () => { editando = null; });

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (dialogo.dataset.guardando === "si") return;
        const datos = {};
        for (const campo of campos) {
            const valor = document.getElementById(campo.id).value.trim();
            datos[campo.clave] = campo.numero ? Number(valor) : valor;
        }
        const esEdicion = editando !== null;

        if (configuracion.confirmarDuplicado) {
            const continuar = await configuracion.confirmarDuplicado({
                datos,
                registroActual: editando,
                registros: estado[propiedad]
            });
            if (!continuar) {
                mensajeFormulario.textContent = "No se realizaron cambios.";
                return;
            }
        }

        const ruta = esEdicion ? `/${plural}/${editando.id}` : `/${plural}/`;
        marcarGuardando(dialogo, true);
        mensajeFormulario.textContent = "Guardando...";
        try {
            const resultado = await solicitar(ruta, { method: esEdicion ? "PUT" : "POST", body: JSON.stringify(datos) });
            buscar.value = "";
            if (!esEdicion) filtro.value = "activos";
            await cargar();
            dialogo.close();
            tabla.querySelector(`.editar-${singular}[data-id="${resultado.id}"]`)?.focus({ preventScroll: true });
            mensaje.textContent = "Registro guardado correctamente.";
            document.dispatchEvent(new Event("biblioteca:actualizada"));
        } catch (error) {
            mensajeFormulario.textContent = error.message;
            mensajeFormulario.scrollIntoView({ block: "nearest" });
        } finally {
            marcarGuardando(dialogo, false);
        }
    });

    tabla.addEventListener("click", async evento => {
        const boton = evento.target.closest("button[data-id]");
        if (!boton || cambiandoEstado) return;
        const registro = estado[propiedad].find(elemento => elemento.id === Number(boton.dataset.id));
        if (!registro) return;
        if (boton.classList.contains(`editar-${singular}`)) {
            abrir(registro);
            return;
        }
        const accion = registro.activo ? "Desactivar" : "Reactivar";
        cambiandoEstado = true;
        try {
            const confirmado = await confirmarAccion(
                `${accion} ${nombre}`,
                registro.activo
                    ? `Se desactivará «${etiqueta(registro)}». Sus datos e historial se conservarán y podrás reactivarlo.`
                    : `«${etiqueta(registro)}» volverá a estar disponible.`,
                accion
            );
            if (!confirmado) return;
            boton.disabled = true;
            await solicitar(`/${plural}/${registro.id}/estado`, { method: "PATCH", body: JSON.stringify({ activo: !registro.activo }) });
            await cargar();
            filtro.focus({ preventScroll: true });
            mensaje.textContent = registro.activo ? "Registro desactivado. El historial se conserva." : "Registro reactivado correctamente.";
            document.dispatchEvent(new Event("biblioteca:actualizada"));
        } catch (error) {
            mensaje.textContent = error.message;
        } finally {
            boton.disabled = false;
            cambiandoEstado = false;
        }
    });

    return { cargar, mostrar };
}

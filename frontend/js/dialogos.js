// Los dialogos nativos gestionan el foco, Escape y el bloqueo del fondo.
for (const dialogo of document.querySelectorAll(".modal-crud")) {
    dialogo.addEventListener("click", evento => {
        if (evento.target.closest("[data-cerrar-modal]")) dialogo.close();
    });
    dialogo.addEventListener("cancel", evento => {
        if (dialogo.dataset.guardando === "si") evento.preventDefault();
    });
}

export function marcarGuardando(dialogo, guardando) {
    dialogo.dataset.guardando = guardando ? "si" : "no";
    for (const boton of dialogo.querySelectorAll("button")) boton.disabled = guardando;
}

export function confirmarAccion(titulo, detalle, accion) {
    const dialogo = document.getElementById("modal-confirmacion");
    document.getElementById("titulo-confirmacion").textContent = titulo;
    document.getElementById("detalle-confirmacion").textContent = detalle;
    const aceptar = document.getElementById("aceptar-confirmacion");
    aceptar.textContent = accion;
    dialogo.returnValue = "";
    return new Promise(resolve => {
        aceptar.onclick = () => dialogo.close("aceptar");
        dialogo.addEventListener("close", () => resolve(dialogo.returnValue === "aceptar"), { once: true });
        dialogo.showModal();
    });
}

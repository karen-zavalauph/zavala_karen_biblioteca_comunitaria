const enlaces = document.querySelectorAll(".enlaces-menu a");
const vistas = document.querySelectorAll(".vista-modulo");

function mostrarVista() {
    const id = window.location.hash.slice(1) || "inicio";
    const seleccionada = document.getElementById(id);
    const destino = seleccionada?.classList.contains("vista-modulo") ? seleccionada : document.getElementById("inicio");
    for (const vista of vistas) vista.classList.toggle("activa", vista === destino);
    for (const enlace of enlaces) {
        const activo = enlace.hash === `#${destino.id}`;
        enlace.classList.toggle("activo", activo);
        if (activo) {
            enlace.setAttribute("aria-current", "page");
            enlace.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
        else enlace.removeAttribute("aria-current");
    }
    window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("hashchange", mostrarVista);
mostrarVista();

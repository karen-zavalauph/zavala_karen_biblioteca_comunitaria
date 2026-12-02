import { token } from "./contexto.js";

export async function solicitar(ruta, opciones = {}) {
    const respuesta = await fetch(ruta, {
        ...opciones,
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            ...opciones.headers
        }
    });
    if (respuesta.status === 401) {
        sessionStorage.removeItem("access_token");
        window.location.href = "/frontend/login.html";
        throw new Error("Tu sesión terminó. Inicia sesión de nuevo.");
    }
    const datos = respuesta.status === 204 ? null : await respuesta.json();
    if (!respuesta.ok) {
        let detalle = "No se pudo completar la operación.";
        if (typeof datos.detail === "string") detalle = datos.detail;
        if (Array.isArray(datos.detail)) detalle = datos.detail.map(error => error.msg).join(". ");
        throw new Error(detalle);
    }
    return datos;
}



document.getElementById("cerrar-sesion").addEventListener("click", () => {
    sessionStorage.removeItem("access_token");
    window.location.href = "/frontend/login.html";
});

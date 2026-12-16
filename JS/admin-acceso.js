/* =========================================================
   admin-acceso.js — Acceso al panel de administrador
   - Pide login (el mismo modal de auth.js) y solo deja entrar
     a cuentas con rol "admin".
   - Cambia entre las vistas Servicios / Calendario / Barberos.
   ========================================================= */
(() => {
    "use strict";

    const SESION_KEY = "tbc_sesion";
    const INICIO = "../index.html";

    const shell = document.getElementById("admin-shell");
    const nombreEl = document.getElementById("admin-nombre");
    const btnSalir = document.getElementById("admin-salir");
    const vistas = {
        servicios: document.getElementById("vista-servicios"),
        calendario: document.getElementById("vista-calendario"),
        barberos: document.getElementById("vista-barberos"),
    };
    const enlaces = document.querySelectorAll(".admin-menu a[data-vista]");

    /* ---------- Vistas ---------- */
    function vistaDesdeHash() {
        const hash = window.location.hash;
        if (hash === "#calendario") return "calendario";
        if (hash === "#barberos") return "barberos";
        return "servicios";
    }

    function activarVista(nombre) {
        const vista = nombre === "calendario" || nombre === "barberos" ? nombre : "servicios";

        Object.entries(vistas).forEach(([clave, nodo]) => {
            if (nodo) nodo.hidden = clave !== vista;
        });

        enlaces.forEach((a) => {
            const activo = a.dataset.vista === vista;
            a.classList.toggle("active", activo);
            if (activo) a.setAttribute("aria-current", "page");
            else a.removeAttribute("aria-current");
        });

        /* Al abrir el calendario se vuelve a leer tbc_reservas */
        if (vista === "calendario" && window.TBCCalendario) window.TBCCalendario.render();

        /* Al abrir Barberos se vuelve a pedir la lista al backend */
        if (vista === "barberos" && window.TBCBarberosAdmin) window.TBCBarberosAdmin.cargar();
    }

    window.addEventListener("hashchange", () => {
        if (!shell.hidden) activarVista(vistaDesdeHash());
    });

    /* ---------- Acceso ---------- */
    function mostrarPanel() {
        const usuario = window.TBCAuth.usuarioActivo();
        if (nombreEl && usuario) nombreEl.textContent = usuario.nombre;
        if (btnSalir) btnSalir.hidden = false;

        shell.hidden = false;
        activarVista(vistaDesdeHash());
    }

    function ocultarPanel() {
        shell.hidden = true;
        if (btnSalir) btnSalir.hidden = true;
    }

    function pedirAcceso(mensaje) {
        ocultarPanel();
        window.TBCAuth.abrirLogin({
            soloAdmin: true,
            mensaje,
            alAutenticar: mostrarPanel,
            alCancelar: () => window.location.replace(INICIO),
        });
    }

    function verificarAcceso() {
        /* Si auth.js no cargó, nadie entra */
        if (!window.TBCAuth) {
            window.location.replace(INICIO);
            return;
        }

        if (window.TBCAuth.esAdmin()) {
            mostrarPanel();
        } else if (window.TBCAuth.haySesion()) {
            pedirAcceso("Tu cuenta no tiene permisos de administrador. Inicia sesión con una cuenta de administrador.");
        } else {
            pedirAcceso("Acceso restringido. Inicia sesión con tu cuenta de administrador.");
        }
    }

    /* Cerrar sesión desde el panel */
    if (btnSalir) {
        btnSalir.addEventListener("click", () => {
            window.TBCAuth.cerrarSesion();
            window.location.replace(INICIO);
        });
    }

    /* Si la sesión cambia en otra pestaña (por ejemplo, cierran sesión), se vuelve a validar */
    window.addEventListener("storage", (event) => {
        if (event.key === SESION_KEY && window.TBCAuth && !window.TBCAuth.esAdmin()) {
            window.location.reload();
        }
    });

    document.addEventListener("DOMContentLoaded", verificarAcceso);
})();
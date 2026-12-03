/* =========================================================
   barberos-api.js — Cliente de la API de barberos
   Lo usan el panel de administrador y Sobre Nosotros.
   ========================================================= */
(() => {
    "use strict";

    /* Cambia esta URL cuando el backend esté desplegado */
    const API_URL = "http://localhost:8080/api/barberos";

    function cabeceras(conCuerpo) {
        const h = { Accept: "application/json" };
        if (conCuerpo) h["Content-Type"] = "application/json";
        /* TODO (seguridad): cuando exista JWT, agregar aquí
           h["Authorization"] = "Bearer " + token; */
        return h;
    }

    async function peticion(url, opciones = {}) {
        let respuesta;
        try {
            respuesta = await fetch(url, opciones);
        } catch (err) {
            throw new Error("No se pudo conectar con el servidor. Verifica que el backend esté encendido.");
        }

        if (respuesta.status === 204) return null;

        let datos = null;
        try {
            datos = await respuesta.json();
        } catch (err) {
            /* respuesta sin cuerpo JSON */
        }

        if (!respuesta.ok) {
            const error = new Error((datos && (datos.message || datos.detail)) || `Error ${respuesta.status}`);
            error.status = respuesta.status;
            error.errores = (datos && datos.errores) || {};
            throw error;
        }
        return datos;
    }

    window.TBCBarberosAPI = {
        API_URL,

        listar(soloActivos = false) {
            const url = soloActivos ? `${API_URL}?activo=true` : API_URL;
            return peticion(url, { headers: cabeceras(false) });
        },

        crear(barbero) {
            return peticion(API_URL, {
                method: "POST",
                headers: cabeceras(true),
                body: JSON.stringify(barbero),
            });
        },

        actualizar(id, barbero) {
            return peticion(`${API_URL}/${id}`, {
                method: "PUT",
                headers: cabeceras(true),
                body: JSON.stringify(barbero),
            });
        },

        eliminar(id) {
            return peticion(`${API_URL}/${id}`, {
                method: "DELETE",
                headers: cabeceras(false),
            });
        },
    };
})();
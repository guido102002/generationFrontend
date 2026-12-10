(() => {
    "use strict";
    const R = "/api/barberos";
    const api = window.TBCApi;
    window.TBCBarberosAPI = {
        listar: (activos = false) => api.pedir(activos ? R + "?activo=true" : R),
        crear: (b) => api.pedir(R, "POST", b),
        actualizar: (id, b) => api.pedir(`${R}/${id}`, "PUT", b),
        eliminar: (id) => api.pedir(`${R}/${id}`, "DELETE"),
    };
})();
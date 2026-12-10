(() => {
    "use strict";
    const BASE = ["localhost", "127.0.0.1"].includes(location.hostname)
        ? "http://localhost:8080" : "https://generationbackend.onrender.com";
    const SESION = "tbc_sesion";

    /* La sesión solo se borra si el token está vencido o dañado */
    function sesion() {
        try {
            const s = JSON.parse(localStorage.getItem(SESION));
            if (!s) return null;
            const parte = s.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
            if (JSON.parse(atob(parte)).exp * 1000 <= Date.now()) throw new Error("vencido");
            return s;
        } catch {
            localStorage.removeItem(SESION);
            return null;
        }
    }

    async function pedir(ruta, method = "GET", cuerpo) {
        const headers = { Accept: "application/json" };
        const token = sesion()?.token;
        if (token && !/\/(login|registro)$/.test(ruta)) headers.Authorization = "Bearer " + token;
        if (cuerpo) headers["Content-Type"] = "application/json";

        let res;
        try {
            res = await fetch(BASE + ruta, { method, headers, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
        } catch {
            throw new Error("No se pudo conectar con el servidor.");
        }
        const datos = await res.json().catch(() => null);
        if (!res.ok) {
            const error = new Error(datos?.message || `Error ${res.status} en ${ruta}`);
            error.status = res.status;
            error.errores = datos?.errores || {};
            throw error;
        }
        return datos;
    }

    async function syncServicios() {
        const lista = await pedir("/api/servicios");
        localStorage.setItem("tbc_servicios", JSON.stringify(lista));
        window.dispatchEvent(new StorageEvent("storage", { key: "tbc_servicios" }));
        return lista;
    }

    async function llenarBarberos() {
        const selects = ["hero-barbero", "carrito-barbero-select"]
            .map((id) => document.getElementById(id)).filter(Boolean);
        if (!selects.length) return;
        const lista = await pedir("/api/barberos?activo=true");
        selects.forEach((s) => {
            const actual = s.value;
            s.replaceChildren(new Option("Cualquiera"), ...lista.map((b) => new Option(b.nombre)));
            s.value = lista.some((b) => b.nombre === actual) ? actual : "Cualquiera";
        });
    }

    window.TBCApi = { pedir, sesion, syncServicios, llenarBarberos };
    document.addEventListener("DOMContentLoaded", () => {
        syncServicios().catch(console.warn);
        llenarBarberos().catch(console.warn);
    });
})();
/* =========================================================
   barberos-publico.js — Lista de barberos en "Sobre Nosotros"
   Lee los barberos ACTIVOS desde el backend y se actualiza solo.
   ========================================================= */
(() => {
    "use strict";

    const grid = document.getElementById("barberos-grid");
    if (!grid || !window.TBCBarberosAPI) return;

    const INTERVALO_MS = 30000; // refresco automático cada 30 s
    let ultimaFirma = null; // evita redibujar si no hubo cambios

    function escapeHTML(texto) {
        return String(texto ?? "").replace(/[&<>"']/g, (c) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        }[c]));
    }

    /* Esta página vive en /Pages, así que las rutas relativas llevan "../" */
    function resolverFoto(src) {
        if (!src) return "";
        if (/^(data:|https?:|\/\/)/i.test(src)) return src;
        return "../" + src.replace(/^(\.\.\/|\.\/|\/)+/, "");
    }

    function crearCard(b) {
        const foto = resolverFoto(b.fotoUrl);
        const imagen = foto
            ? `<img src="${escapeHTML(foto)}" alt="Foto de ${escapeHTML(b.nombre)}" class="img-fluid barber-avatar">`
            : `<i class="bi bi-person-fill" style="font-size:3.5rem;color:var(--gold-dark);"></i>`;

        return `
            <div class="col-md-6 col-lg-4">
                <div class="custom-card barber-card h-100 text-center p-4">
                    <div class="barber-img-container mx-auto mb-4">${imagen}</div>
                    <h3 class="barber-name mb-1">${escapeHTML(b.nombre)}</h3>
                    <span class="barber-specialty d-block mb-0">${escapeHTML(b.especialidad)}</span>
                </div>
            </div>`;
    }

    function pintar(lista) {
        grid.innerHTML = lista.length
            ? lista.map(crearCard).join("")
            : `<div class="col-12 text-center"><p>Por ahora no hay barberos disponibles.</p></div>`;
    }

    async function cargar() {
        try {
            const lista = await window.TBCBarberosAPI.listar(true);
            const firma = JSON.stringify(lista);
            if (firma === ultimaFirma) return;
            ultimaFirma = firma;
            pintar(lista);
        } catch (err) {
            console.warn("No se pudieron cargar los barberos:", err.message);
            if (ultimaFirma === null) {
                grid.innerHTML = `<div class="col-12 text-center"><p>No pudimos cargar el equipo de barberos en este momento. Intenta de nuevo más tarde.</p></div>`;
            }
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        cargar();
        setInterval(cargar, INTERVALO_MS);
    });

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) cargar();
    });
})();
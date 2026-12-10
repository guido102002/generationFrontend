
(() => {
    "use strict";

    const RESERVAS_KEY = "tbc_reservas";

    const MESES = [
        "enero", "febrero", "marzo", "abril", "mayo", "junio",
        "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
    ];

    const $ = (id) => document.getElementById(id);

    const el = {
        titulo: $("cal-titulo"),
        grid: $("cal-grid"),
        prev: $("cal-prev"),
        next: $("cal-next"),
        hoy: $("cal-hoy"),
        sede: $("cal-filtro-sede"),
        resumen: $("cal-resumen"),
        detalleTitulo: $("cal-detalle-titulo"),
        detalleLista: $("cal-detalle-lista"),
    };

    if (!el.grid) return; // esta página no tiene calendario

    /* ---------- Utilidades ---------- */
    const pad = (n) => String(n).padStart(2, "0");
    const aISO = (fecha) => `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}`;

    function fechaDesdeISO(iso) {
        const [anio, mes, dia] = iso.split("-").map(Number);
        return new Date(anio, mes - 1, dia);
    }

    function escapeHTML(texto) {
        return String(texto).replace(/[&<>"']/g, (c) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        }[c]));
    }

    function formatoPrecio(valor) {
        return "$" + new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(Number(valor) || 0);
    }

    function formatearHora(hhmm) {
        if (!hhmm || !String(hhmm).includes(":")) return "Sin hora";
        const [h, m] = String(hhmm).split(":").map(Number);
        const sufijo = h >= 12 ? "pm" : "am";
        const hora12 = h % 12 === 0 ? 12 : h % 12;
        return `${hora12}:${pad(m)} ${sufijo}`;
    }

    function primerNombre(reserva) {
        const nombre = (reserva.cliente && reserva.cliente.nombre) || "Cliente";
        return nombre.trim().split(/\s+/)[0];
    }

    /* ---------- Datos ---------- */
    let cache = [];
    const leerReservas = () => cache;

    async function cargar() {
        try {
            const [citas, detalles, usuarios, barberos, servicios] = await Promise.all(
                ["citas", "detalle-citas", "usuarios", "barberos", "servicios"]
                    .map((r) => window.TBCApi.pedir("/api/" + r)));
            cache = citas.map((c) => {
                const u = usuarios.find((x) => x.idUsuario === c.idUsuario) || {};
                return {
                    ...c,
                    cliente: { nombre: u.nombre, correo: u.email, telefono: u.telefono },
                    barbero: barberos.find((b) => b.idBarbero === c.idBarbero)?.nombre,
                    servicios: detalles.filter((d) => d.idCita === c.idCita)
                        .map((d) => servicios.find((s) => s.id === d.idServicio)).filter(Boolean),
                };
            });
        } catch (err) { console.error(err); }
        render();
    }

    /* Reservas válidas, filtradas por sede si hay filtro */
    function reservasFiltradas() {
        const sede = el.sede ? el.sede.value : "";
        return leerReservas().filter((r) => r && r.fecha && (!sede || r.sede === sede));
    }

    /* { "2026-12-05": [reserva, reserva], ... } ordenado por hora */
    function agruparPorFecha(lista) {
        const mapa = {};
        lista.forEach((r) => {
            if (!mapa[r.fecha]) mapa[r.fecha] = [];
            mapa[r.fecha].push(r);
        });
        Object.values(mapa).forEach((dia) =>
            dia.sort((a, b) => String(a.hora).localeCompare(String(b.hora)))
        );
        return mapa;
    }

    /* ---------- Estado ---------- */
    const hoy = new Date();
    let mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    let seleccionado = aISO(hoy);

    function elegirDiaPorDefecto() {
        const hoyISO = aISO(new Date());
        const mismoMes = mes.getFullYear() === Number(hoyISO.slice(0, 4)) &&
            mes.getMonth() === Number(hoyISO.slice(5, 7)) - 1;
        seleccionado = mismoMes ? hoyISO : aISO(mes);
    }

    /* ---------- Render ---------- */
    function renderCalendario(porFecha) {
        const anio = mes.getFullYear();
        const m = mes.getMonth();
        const hoyISO = aISO(new Date());

        const offset = (new Date(anio, m, 1).getDay() + 6) % 7; // semana empieza en lunes
        const diasMes = new Date(anio, m + 1, 0).getDate();

        let totalMes = 0;
        let ingresosMes = 0;
        let html = "";

        for (let i = 0; i < offset; i++) {
            html += '<div class="cal-vacio" aria-hidden="true"></div>';
        }

        for (let dia = 1; dia <= diasMes; dia++) {
            const iso = `${anio}-${pad(m + 1)}-${pad(dia)}`;
            const lista = porFecha[iso] || [];

            totalMes += lista.length;
            ingresosMes += lista.reduce((suma, r) => suma + (Number(r.total) || 0), 0);

            const clases = ["cal-dia"];
            if (iso === hoyISO) clases.push("es-hoy");
            if (iso === seleccionado) clases.push("seleccionado");
            if (lista.length) clases.push("con-reservas");

            const chips = lista
                .slice(0, 2)
                .map((r) => `<span class="cal-chip">${escapeHTML(formatearHora(r.hora))} · ${escapeHTML(primerNombre(r))}</span>`)
                .join("");
            const mas = lista.length > 2 ? `<span class="cal-mas">+${lista.length - 2} más</span>` : "";

            html += `
                <button type="button" class="${clases.join(" ")}" data-fecha="${iso}"
                        aria-pressed="${iso === seleccionado}"
                        aria-label="${dia} de ${MESES[m]}: ${lista.length} ${lista.length === 1 ? "reserva" : "reservas"}">
                    <span class="cal-num">${dia}</span>
                    ${lista.length ? `<span class="cal-cuenta">${lista.length}</span>` : ""}
                    <span class="cal-chips">${chips}${mas}</span>
                </button>`;
        }

        el.grid.innerHTML = html;
        el.titulo.textContent = `${MESES[m]} ${anio}`;
        el.resumen.textContent =
            `${totalMes} ${totalMes === 1 ? "reserva" : "reservas"} en ${MESES[m]}` +
            (totalMes ? ` · Total estimado ${formatoPrecio(ingresosMes)}` : "");
    }

    function tarjetaReserva(r) {
        const cliente = r.cliente || {};
        const servicios = (r.servicios || []).map((s) => s.nombre).filter(Boolean).join(", ") || "—";
        const contacto = [];
        if (cliente.correo) contacto.push(`<i class="bi bi-envelope"></i> ${escapeHTML(cliente.correo)}`);
        if (cliente.telefono) contacto.push(`<i class="bi bi-telephone"></i> ${escapeHTML(cliente.telefono)}`);

        return `
            <article class="cal-reserva">
                <div class="cal-reserva-head">
                    <strong class="cal-hora">${escapeHTML(formatearHora(r.hora))}</strong>
                    <span class="badge-sede">${escapeHTML(r.sede || "Sin sede")}</span>
                </div>
                <p class="cal-linea cal-cliente"><i class="bi bi-person"></i> ${escapeHTML(cliente.nombre || "Cliente")}</p>
                <p class="cal-linea"><i class="bi bi-scissors"></i> ${escapeHTML(servicios)}</p>
                <p class="cal-linea"><i class="bi bi-person-badge"></i> Barbero: ${escapeHTML(r.barbero || "Cualquiera")}</p>
                ${r.duracion ? `<p class="cal-linea"><i class="bi bi-clock"></i> Duración estimada: ${escapeHTML(r.duracion)} min</p>` : ""}
                ${contacto.length ? `<p class="cal-linea cal-contacto">${contacto.join(" &nbsp;·&nbsp; ")}</p>` : ""}
                ${r.total ? `<p class="cal-linea cal-total">Total: ${formatoPrecio(r.total)}</p>` : ""}
                ${r.observacion ? `<p class="cal-linea cal-obs"><i class="bi bi-chat-left-text"></i> ${escapeHTML(r.observacion)}</p>` : ""}
            </article>`;
    }

    function renderDetalle(porFecha) {
        const lista = porFecha[seleccionado] || [];

        const texto = fechaDesdeISO(seleccionado).toLocaleDateString("es-CO", {
            weekday: "long", day: "numeric", month: "long", year: "numeric",
        });
        el.detalleTitulo.textContent = texto.charAt(0).toUpperCase() + texto.slice(1);

        el.detalleLista.innerHTML = lista.length
            ? lista.map(tarjetaReserva).join("")
            : '<p class="cal-vacio-texto">No hay reservas para este día.</p>';
    }

    function render() {
        const porFecha = agruparPorFecha(reservasFiltradas());
        renderCalendario(porFecha);
        renderDetalle(porFecha);
    }

    /* ---------- Eventos ---------- */
    el.grid.addEventListener("click", (event) => {
        const boton = event.target.closest(".cal-dia");
        if (!boton) return;
        seleccionado = boton.dataset.fecha;
        render();
    });

    el.prev.addEventListener("click", () => {
        mes = new Date(mes.getFullYear(), mes.getMonth() - 1, 1);
        elegirDiaPorDefecto();
        render();
    });

    el.next.addEventListener("click", () => {
        mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1);
        elegirDiaPorDefecto();
        render();
    });

    el.hoy.addEventListener("click", () => {
        const ahora = new Date();
        mes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
        seleccionado = aISO(ahora);
        render();
    });

    if (el.sede) el.sede.addEventListener("change", render);

    /* Si un cliente reserva en otra pestaña, el calendario se actualiza solo */
    window.addEventListener("storage", (event) => {
        if (event.key === RESERVAS_KEY || event.key === null) render();
    });

    window.TBCCalendario = { render: cargar };

    document.addEventListener("DOMContentLoaded", render);
})();
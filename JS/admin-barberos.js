/* =========================================================
   admin-barberos.js — CRUD de barberos (panel de administrador)
   Se conecta al backend Spring Boot mediante TBCBarberosAPI.
   ========================================================= */
(() => {
    "use strict";

    const api = window.TBCBarberosAPI;
    const $ = (id) => document.getElementById(id);

    const form = $("barbero-form");
    if (!form || !api) return;

    const MAX_IMG_BYTES = 3 * 1024 * 1024; // 3 MB antes de comprimir
    const IMG_MAX_SIDE = 400; // lado máximo al comprimir (px)

    /* ---------- Referencias ---------- */
    const formTitle = $("brb-form-title");
    const fId = $("brb-id");
    const fNombre = $("brb-nombre");
    const fEspecialidad = $("brb-especialidad");
    const fImagen = $("brb-imagen");
    const fActivo = $("brb-activo");
    const imgPreview = $("brb-image-preview");
    const imgPlaceholder = $("brb-image-placeholder");
    const btnQuitarImagen = $("btn-brb-quitar-imagen");
    const btnGuardar = $("btn-brb-guardar");
    const btnCancelar = $("btn-brb-cancelar");
    const buscador = $("brb-buscador");
    const totalEl = $("brb-total");
    const tabla = $("tabla-barberos");
    const avisoServidor = $("brb-error-servidor");
    const toastEl = $("admin-toast");

    const modalEl = $("modal-eliminar-barbero");
    const modalNombre = $("modal-eliminar-barbero-nombre");
    const btnConfirmarEliminar = $("btn-confirmar-eliminar-barbero");
    const modalEliminar = new bootstrap.Modal(modalEl);

    /* ---------- Estado ---------- */
    let barberos = [];
    let fotoActual = "";
    let idAEliminar = null;
    let toastTimer = null;

    /* ---------- Utilidades ---------- */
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

    function mostrarToast(mensaje, tipo = "ok") {
        toastEl.textContent = mensaje;
        toastEl.classList.toggle("error", tipo === "error");
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
    }

    function mostrarAviso(mensaje) {
        if (!mensaje) {
            avisoServidor.classList.add("d-none");
            avisoServidor.textContent = "";
            return;
        }
        avisoServidor.textContent = mensaje;
        avisoServidor.classList.remove("d-none");
    }

    /* ---------- Carga y tabla ---------- */
    async function cargar() {
        try {
            barberos = await api.listar(false);
            mostrarAviso("");
        } catch (err) {
            barberos = [];
            mostrarAviso(err.message);
        }
        renderTabla();
    }

    function renderTabla() {
        const filtro = buscador.value.trim().toLowerCase();

        const lista = barberos.filter((b) =>
            [b.nombre, b.especialidad].some((c) => String(c ?? "").toLowerCase().includes(filtro))
        );

        totalEl.textContent = barberos.length;

        if (lista.length === 0) {
            const mensaje = barberos.length === 0
                ? "Aún no hay barberos. Crea el primero con el formulario."
                : "Ningún barbero coincide con tu búsqueda.";
            tabla.innerHTML = `<tr><td colspan="5" class="empty-state">${mensaje}</td></tr>`;
            return;
        }

        tabla.innerHTML = lista.map((b) => {
            const editando = String(b.idBarbero) === fId.value;
            const foto = resolverFoto(b.fotoUrl);
            const miniatura = foto
                ? `<img class="thumb" src="${escapeHTML(foto)}" alt="Foto de ${escapeHTML(b.nombre)}">`
                : `<div class="thumb d-flex align-items-center justify-content-center"><i class="bi bi-person"></i></div>`;
            const estado = b.activo !== false
                ? `<span class="badge-sede">Activo</span>`
                : `<span class="badge-sede badge-inactivo">Inactivo</span>`;

            return `
                <tr class="${editando ? "row-editing" : ""}">
                    <td>${b.idBarbero}</td>
                    <td>${miniatura}</td>
                    <td>
                        <strong>${escapeHTML(b.nombre)}</strong><br>
                        <small style="color:var(--grey)">${escapeHTML(b.especialidad)}</small>
                    </td>
                    <td>${estado}</td>
                    <td>
                        <div class="cell-actions">
                            <button type="button" class="btn-admin-edit" data-action="editar" data-id="${b.idBarbero}">
                                <i class="bi bi-pencil-square"></i> Editar
                            </button>
                            <button type="button" class="btn-admin-delete" data-action="eliminar" data-id="${b.idBarbero}">
                                <i class="bi bi-trash"></i> Eliminar
                            </button>
                        </div>
                    </td>
                </tr>`;
        }).join("");
    }

    tabla.addEventListener("click", (e) => {
        const boton = e.target.closest("button[data-action]");
        if (!boton) return;
        const id = Number(boton.dataset.id);
        if (boton.dataset.action === "editar") iniciarEdicion(id);
        if (boton.dataset.action === "eliminar") pedirEliminar(id);
    });

    buscador.addEventListener("input", renderTabla);

    /* ---------- Validación ---------- */
    const reglas = {
        nombre: () => (fNombre.value.trim().length < 3 ? "Escribe un nombre de al menos 3 caracteres." : ""),
        especialidad: () => (fEspecialidad.value.trim().length < 3 ? "Escribe la especialidad (mín. 3 caracteres)." : ""),
    };

    const campos = {
        nombre: fNombre,
        especialidad: fEspecialidad,
    };

    function ponerError(nombre, mensaje) {
        const errorEl = form.querySelector(`.field-error[data-for="${nombre}"]`);
        if (errorEl) errorEl.textContent = mensaje;
        if (campos[nombre]) campos[nombre].classList.toggle("is-invalid", Boolean(mensaje));
    }

    function validarCampo(nombre) {
        const mensaje = reglas[nombre]();
        ponerError(nombre, mensaje);
        return !mensaje;
    }

    Object.keys(reglas).forEach((nombre) => {
        const campo = campos[nombre];
        campo.addEventListener("blur", () => validarCampo(nombre));
        campo.addEventListener("input", () => {
            if (campo.classList.contains("is-invalid")) validarCampo(nombre);
        });
    });

    function limpiarErrores() {
        form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
        form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    }

    /* ---------- Imagen ---------- */
    function mostrarImagen(src) {
        fotoActual = src || "";
        if (fotoActual) {
            imgPreview.src = resolverFoto(fotoActual);
            imgPreview.hidden = false;
            imgPlaceholder.hidden = true;
            btnQuitarImagen.hidden = false;
        } else {
            imgPreview.removeAttribute("src");
            imgPreview.hidden = true;
            imgPlaceholder.hidden = false;
            btnQuitarImagen.hidden = true;
        }
    }

    function comprimirImagen(archivo) {
        return new Promise((resolve, reject) => {
            const lector = new FileReader();
            lector.onerror = () => reject(new Error("No se pudo leer el archivo."));
            lector.onload = () => {
                const img = new Image();
                img.onerror = () => reject(new Error("El archivo no es una imagen válida."));
                img.onload = () => {
                    const escala = Math.min(1, IMG_MAX_SIDE / Math.max(img.width, img.height));
                    const canvas = document.createElement("canvas");
                    canvas.width = Math.round(img.width * escala);
                    canvas.height = Math.round(img.height * escala);
                    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", 0.8));
                };
                img.src = lector.result;
            };
            lector.readAsDataURL(archivo);
        });
    }

    fImagen.addEventListener("change", async () => {
        const archivo = fImagen.files[0];
        ponerError("imagen", "");
        if (!archivo) return;

        if (!/^image\/(png|jpeg|webp)$/.test(archivo.type)) {
            ponerError("imagen", "Formato no permitido. Usa PNG, JPG o WEBP.");
            fImagen.value = "";
            return;
        }
        if (archivo.size > MAX_IMG_BYTES) {
            ponerError("imagen", "La imagen pesa más de 3 MB.");
            fImagen.value = "";
            return;
        }

        try {
            mostrarImagen(await comprimirImagen(archivo));
        } catch (err) {
            ponerError("imagen", err.message);
            fImagen.value = "";
        }
    });

    btnQuitarImagen.addEventListener("click", () => {
        fImagen.value = "";
        mostrarImagen("");
    });

    /* ---------- Formulario (crear / editar) ---------- */
    function resetFormulario() {
        form.reset();
        fId.value = "";
        fImagen.value = "";
        fActivo.checked = true;
        mostrarImagen("");
        limpiarErrores();
        formTitle.textContent = "Agregar nuevo barbero";
        btnGuardar.innerHTML = '<i class="bi bi-save me-1"></i>Guardar barbero';
        btnCancelar.hidden = true;
        renderTabla();
    }

    function iniciarEdicion(id) {
        const barbero = barberos.find((b) => b.idBarbero === id);
        if (!barbero) return;

        limpiarErrores();
        fId.value = barbero.idBarbero;
        fNombre.value = barbero.nombre;
        fEspecialidad.value = barbero.especialidad;
        fActivo.checked = barbero.activo !== false;
        fImagen.value = "";
        mostrarImagen(barbero.fotoUrl);

        formTitle.textContent = `Editar barbero #${barbero.idBarbero}`;
        btnGuardar.innerHTML = '<i class="bi bi-arrow-repeat me-1"></i>Actualizar barbero';
        btnCancelar.hidden = false;

        renderTabla();
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        fNombre.focus({ preventScroll: true });
    }

    btnCancelar.addEventListener("click", resetFormulario);

    /* Errores que devuelve el backend (400) */
    function mostrarErroresServidor(errores) {
        const alias = { fotoUrl: "imagen" };
        Object.entries(errores || {}).forEach(([campo, mensaje]) => {
            ponerError(alias[campo] || campo, mensaje);
        });
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const todoValido = Object.keys(reglas).map(validarCampo).every(Boolean);
        if (!todoValido) {
            mostrarToast("Revisa los campos marcados.", "error");
            return;
        }

        const datos = {
            nombre: fNombre.value.trim(),
            especialidad: fEspecialidad.value.trim(),
            fotoUrl: fotoActual || null,
            activo: fActivo.checked,
        };

        const editando = fId.value !== "";
        btnGuardar.disabled = true;

        try {
            if (editando) {
                await api.actualizar(Number(fId.value), datos);
                mostrarToast("Barbero actualizado.");
            } else {
                await api.crear(datos);
                mostrarToast("Barbero creado.");
            }
            resetFormulario();
            await cargar();
        } catch (err) {
            mostrarErroresServidor(err.errores);
            mostrarToast(err.message, "error");
        } finally {
            btnGuardar.disabled = false;
        }
    });

    /* ---------- Eliminar ---------- */
    function pedirEliminar(id) {
        const barbero = barberos.find((b) => b.idBarbero === id);
        if (!barbero) return;
        idAEliminar = id;
        modalNombre.textContent = barbero.nombre;
        modalEliminar.show();
    }

    btnConfirmarEliminar.addEventListener("click", async () => {
        if (idAEliminar === null) return;
        const id = idAEliminar;
        btnConfirmarEliminar.disabled = true;

        try {
            await api.eliminar(id);
            if (fId.value === String(id)) resetFormulario();
            mostrarToast("Barbero eliminado.");
            await cargar();
        } catch (err) {
            mostrarToast(err.message, "error");
        } finally {
            btnConfirmarEliminar.disabled = false;
            idAEliminar = null;
            modalEliminar.hide();
        }
    });

    /* admin-acceso.js llama a cargar() cada vez que se abre la vista Barberos */
    window.TBCBarberosAdmin = { cargar };
})();
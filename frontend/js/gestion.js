// ============================================================
// PANEL DE GESTIÓN - Riccione
// ============================================================

// --- Sesión ---
const restId    = localStorage.getItem('restaurante_id');
const restNombre = localStorage.getItem('restaurante_nombre');
const usuarioLogueado = localStorage.getItem('usuario_logueado');

if (!restId) window.location.href = 'login.html';

const ES_RESTAURANTE_PRINCIPAL = restNombre &&
    restNombre.trim().toLowerCase() === 'restaurante';

// --- URLs de PDFs (declaradas aquí para evitar TDZ) ---
const pdfUrl = window.supabaseClient.storage
    .from('menus').getPublicUrl(`${restId}.pdf`).data.publicUrl;

const pdfDeliveryUrl = window.supabaseClient.storage
    .from('menus').getPublicUrl(`${restId}-delivery.pdf`).data.publicUrl;

// --- Cache local de menús ---
let menusDia = [];

// --- Llenar bienvenida ---
document.getElementById('nombre-usuario').textContent = usuarioLogueado || '';
document.getElementById('nombre-restaurante').textContent = restNombre || '';

// --- Verificar PDF actual ---
fetch(pdfUrl, { method: 'HEAD' })
    .then(res => {
        if (res.ok) {
            document.getElementById('pdf-actual-info').style.display = 'flex';
            document.getElementById('pdf-link').href = pdfUrl;
        }
    })
    .catch(() => {});

// --- Mostrar secciones según restaurante ---
if (ES_RESTAURANTE_PRINCIPAL) {
    document.getElementById('pdf-row').classList.add('dos-pdfs');
    document.getElementById('seccion-pdf-delivery').style.display = 'block';
    document.getElementById('seccion-menu-dia').style.display = 'block';
    verificarPDFDelivery();
    cargarMenusDia();
}

// ============================================================
// PDF CARTA
// ============================================================
async function subirPDF() {
    const file = document.getElementById('pdfInput').files[0];
    const btnEl = document.getElementById('btn-subir');

    if (!file) { mostrarMensaje('pdf-msg', 'Seleccioná un archivo PDF primero.', 'error'); return; }
    if (file.type !== 'application/pdf') { mostrarMensaje('pdf-msg', 'El archivo debe ser un PDF.', 'error'); return; }

    btnEl.disabled = true;
    btnEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Subiendo...';

    const { error } = await window.supabaseClient.storage
        .from('menus').upload(`${restId}.pdf`, file, { upsert: true, cacheControl: '0' });

    btnEl.disabled = false;
    btnEl.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> SUBIR Y REEMPLAZAR CARTA';

    if (error) { mostrarMensaje('pdf-msg', 'Error: ' + error.message, 'error'); return; }

    document.getElementById('pdf-actual-info').style.display = 'flex';
    document.getElementById('pdf-link').href = pdfUrl + '?t=' + Date.now();
    document.getElementById('pdfInput').value = '';
    mostrarMensaje('pdf-msg', '¡Carta actualizada con éxito!', 'ok');
}

// ============================================================
// PDF DELIVERY
// ============================================================
function verificarPDFDelivery() {
    fetch(pdfDeliveryUrl, { method: 'HEAD' })
        .then(res => {
            if (res.ok) {
                document.getElementById('pdf-delivery-actual-info').style.display = 'flex';
                document.getElementById('pdf-delivery-link').href = pdfDeliveryUrl;
            }
        })
        .catch(() => {});
}

async function subirPDFDelivery() {
    const file = document.getElementById('pdfDeliveryInput').files[0];
    const btnEl = document.getElementById('btn-subir-delivery');

    if (!file) { mostrarMensaje('pdf-delivery-msg', 'Seleccioná un archivo PDF primero.', 'error'); return; }
    if (file.type !== 'application/pdf') { mostrarMensaje('pdf-delivery-msg', 'El archivo debe ser un PDF.', 'error'); return; }

    btnEl.disabled = true;
    btnEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Subiendo...';

    const { error } = await window.supabaseClient.storage
        .from('menus').upload(`${restId}-delivery.pdf`, file, { upsert: true, cacheControl: '0' });

    btnEl.disabled = false;
    btnEl.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> SUBIR Y REEMPLAZAR DELIVERY';

    if (error) { mostrarMensaje('pdf-delivery-msg', 'Error: ' + error.message, 'error'); return; }

    document.getElementById('pdf-delivery-actual-info').style.display = 'flex';
    document.getElementById('pdf-delivery-link').href = pdfDeliveryUrl + '?t=' + Date.now();
    document.getElementById('pdfDeliveryInput').value = '';
    mostrarMensaje('pdf-delivery-msg', '¡Carta de delivery actualizada!', 'ok');
}

// ============================================================
// MENÚ DEL DÍA — CRUD
// ============================================================
async function cargarMenusDia() {
    const listaEl = document.getElementById('lista-menus');
    listaEl.innerHTML = '<div class="menu-vacio"><i class="fa-solid fa-spinner fa-spin"></i> Cargando...</div>';

    const { data, error } = await window.supabaseClient
        .from('menu_del_dia')
        .select('*')
        .eq('restaurante_id', Number(restId))
        .order('id', { ascending: false });

    if (error) {
        listaEl.innerHTML = `<div class="menu-vacio"><i class="fa-solid fa-triangle-exclamation"></i><br>Error: ${error.message}</div>`;
        return;
    }

    menusDia = data || [];
    renderListaMenus();
}

function renderListaMenus() {
    const listaEl = document.getElementById('lista-menus');

    if (menusDia.length === 0) {
        listaEl.innerHTML = `<div class="menu-vacio">
            <i class="fa-solid fa-bowl-food"></i>
            No hay sugerencias cargadas aún. Agregá la primera abajo.
        </div>`;
        return;
    }

    listaEl.innerHTML = menusDia.map(item => `
        <div class="menu-item-card ${item.disponible ? '' : 'no-disponible'}" id="card-${item.id}">
            <div class="menu-item-info">
                <div class="plato-nombre">${escapar(item.plato_principal)}</div>
                <div class="plato-detalles">
                    ${item.entrada ? 'Entrada: ' + escapar(item.entrada) : ''}
                    ${item.entrada && item.postre ? ' &bull; ' : ''}
                    ${item.postre ? 'Postre: ' + escapar(item.postre) : ''}
                    ${!item.entrada && !item.postre ? 'Sin entrada ni postre' : ''}
                </div>
                <div class="plato-precio">$${Number(item.precio).toLocaleString('es-AR')}</div>
            </div>
            <div class="menu-item-actions">
                <span class="badge-disponible ${item.disponible ? 'activo' : 'inactivo'}">
                    ${item.disponible ? 'Activo' : 'Inactivo'}
                </span>
                <button class="btn-accion ${item.disponible ? 'btn-toggle-on' : 'btn-toggle-off'}"
                    onclick="toggleDisponible(${item.id}, ${item.disponible})"
                    title="${item.disponible ? 'Desactivar' : 'Activar'}">
                    <i class="fa-solid fa-${item.disponible ? 'eye-slash' : 'eye'}"></i>
                </button>
                <button class="btn-accion btn-editar" onclick="editarMenu(${item.id})">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn-accion btn-eliminar" onclick="eliminarMenu(${item.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

async function guardarMenu() {
    const id = document.getElementById('editando-id').value;
    const plato = document.getElementById('plato').value.trim();
    const precio = document.getElementById('precio').value;

    if (!plato || !precio) { alert('El plato principal y el precio son obligatorios.'); return; }

    const datos = {
        plato_principal: plato,
        entrada: document.getElementById('entrada').value.trim(),
        postre: document.getElementById('postre').value.trim(),
        precio: Number(precio),
        disponible: document.getElementById('disponible').checked,
        restaurante_id: Number(restId)
    };

    const btnEl = document.getElementById('btn-guardar');
    btnEl.disabled = true;
    btnEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Guardando...';

    const { error } = id
        ? await window.supabaseClient.from('menu_del_dia').update(datos).eq('id', id)
        : await window.supabaseClient.from('menu_del_dia').insert(datos);

    btnEl.disabled = false;

    if (error) {
        alert('Error al guardar: ' + error.message);
        btnEl.innerHTML = id
            ? '<i class="fa-solid fa-floppy-disk"></i> ACTUALIZAR'
            : '<i class="fa-solid fa-floppy-disk"></i> AGREGAR SUGERENCIA';
        return;
    }

    limpiarFormulario();
    await cargarMenusDia();
}

function editarMenu(id) {
    const item = menusDia.find(m => m.id === id);
    if (!item) return;

    document.getElementById('editando-id').value = id;
    document.getElementById('plato').value = item.plato_principal;
    document.getElementById('entrada').value = item.entrada || '';
    document.getElementById('postre').value = item.postre || '';
    document.getElementById('precio').value = item.precio;
    document.getElementById('disponible').checked = item.disponible;

    document.getElementById('form-titulo').innerHTML =
        '<i class="fa-solid fa-pen" style="color: var(--red-riccione); margin-right: 6px;"></i>Editando sugerencia';
    document.getElementById('btn-guardar').innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> ACTUALIZAR';
    document.getElementById('btn-cancelar').style.display = 'block';

    document.querySelector('.form-sugerencia').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function eliminarMenu(id) {
    if (!confirm('¿Seguro que querés eliminar esta sugerencia?')) return;

    const { error } = await window.supabaseClient.from('menu_del_dia').delete().eq('id', id);

    if (error) { alert('Error al eliminar: ' + error.message); return; }

    await cargarMenusDia();
}

async function toggleDisponible(id, estadoActual) {
    const { error } = await window.supabaseClient
        .from('menu_del_dia').update({ disponible: !estadoActual }).eq('id', id);

    if (error) { alert('Error: ' + error.message); return; }

    const item = menusDia.find(m => m.id === id);
    if (item) item.disponible = !estadoActual;
    renderListaMenus();
}

function cancelarEdicion() { limpiarFormulario(); }

function limpiarFormulario() {
    document.getElementById('editando-id').value = '';
    document.getElementById('plato').value = '';
    document.getElementById('entrada').value = '';
    document.getElementById('postre').value = '';
    document.getElementById('precio').value = '';
    document.getElementById('disponible').checked = true;

    document.getElementById('form-titulo').innerHTML =
        '<i class="fa-solid fa-plus" style="color: var(--red-riccione); margin-right: 6px;"></i>Nueva Sugerencia';
    document.getElementById('btn-guardar').innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> AGREGAR SUGERENCIA';
    document.getElementById('btn-cancelar').style.display = 'none';
}

// ============================================================
// HELPERS
// ============================================================
function mostrarMensaje(elementId, texto, tipo) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = texto;
    el.style.color = tipo === 'error' ? 'var(--red-riccione)' : '#1a7a3c';
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 4000);
}

function escapar(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = 'login.html';
}

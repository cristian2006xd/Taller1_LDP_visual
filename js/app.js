const API_URL = 'http://localhost:8080/api/motos';
const MARCA_URL = 'http://localhost:8080/api/marcas';
const CLIENTE_URL = 'http://localhost:8080/api/clientes';
const ACCESORIO_URL = 'http://localhost:8080/api/accesorios';
const VENTA_URL = 'http://localhost:8080/api/ventas';
const API_BASE = 'http://localhost:8080/api';

// --- FUNCIONES DE INICIO Y VISTAS ---

async function cargarDatosIniciales() {
    const resMarcas = await fetch(MARCA_URL);
    const marcas = await resMarcas.json();
    document.querySelectorAll('select[id$="marca"]').forEach(select => {
        select.innerHTML = '<option value="">Seleccione marca</option>';
        marcas.forEach(m => select.innerHTML += `<option value="${m.id}">${m.nombre}</option>`);
    });

    const resClientes = await fetch(CLIENTE_URL);
    const clientes = await resClientes.json();
    const selCli = document.getElementById('vta-cliente');
    selCli.innerHTML = '<option value="">Seleccione Cliente</option>';
    clientes.forEach(c => selCli.innerHTML += `<option value="${c.id}">${c.nombre} ${c.apellido}</option>`);

    const resMotos = await fetch(API_URL);
    const motos = await resMotos.json();
    const selMoto = document.getElementById('vta-moto');
    selMoto.innerHTML = '<option value="">Seleccione Moto</option>';
    motos.forEach(m => selMoto.innerHTML += `<option value="${m.id}">${m.modelo}</option>`);
}

function ingresar() {
    document.getElementById('pantalla-portada').style.display = 'none';
    document.getElementById('contenido-principal').classList.remove('oculto');
    cargarDatosIniciales();
    mostrarVista('registrar');
}

function mostrarVista(idVista) {
    document.querySelectorAll('.vista').forEach(v => v.classList.add('oculto'));
    document.getElementById(idVista).classList.remove('oculto');
    // Actualizamos el estado activo de los botones
    document.querySelectorAll('.navbar button').forEach(btn => btn.classList.remove('active'));
    event?.target.classList.add('active');
    
    if (idVista === 'listar') listarGeneral();
}

function limpiarCampos(prefijo = "") {
    document.querySelectorAll(prefijo ? `input[id^="${prefijo}"], select[id^="${prefijo}"]` : 'input, select')
            .forEach(el => el.value = '');
}

// --- BUSCADOR GENERAL ---

async function buscarGeneral() {
    const tipo = document.getElementById('tipo-busqueda').value;
    const id = document.getElementById('search-id').value;
    const resDiv = document.getElementById('resultado-busqueda');
    
    if (!id) return alert("Ingresa un ID");

    try {
        const res = await fetch(`${API_BASE}/${tipo}/${id}`);
        if (!res.ok) throw new Error("No encontrado");
        const data = await res.json();
        
        let html = `<h4>Resultado (${tipo}):</h4><pre>${JSON.stringify(data, null, 2)}</pre>`;
        resDiv.innerHTML = html;
    } catch (err) {
        resDiv.innerHTML = "<p style='color:red;'>Registro no encontrado.</p>";
    }
}

// --- LÓGICA DE MOTOS (ORIGINAL) ---
async function listarMotos() {
    const res = await fetch(API_URL);
    const motos = await res.json();
    let html = '<div class="lista-grid">';
    motos.forEach(m => {
        const nombreMarca = m.marca ? m.marca.nombre : 'Sin marca';
        html += `<div class="card-moto"><h3>${nombreMarca} ${m.modelo}</h3><p>Cil: ${m.cilindrada} | Año: ${m.anio}</p><p>Precio: $${m.precio}</p><small>ID: ${m.id}</small></div>`;
    });
    document.getElementById('lista-motos').innerHTML = html + '</div>';
}

async function crearMoto() {
    const moto = { modelo: document.getElementById('modelo').value, cilindrada: document.getElementById('cilindrada').value, precio: parseFloat(document.getElementById('precio').value), anio: parseInt(document.getElementById('anio').value), marca: { id: document.getElementById('marca').value } };
    await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(moto) });
    alert("Moto registrada");
    limpiarCampos();
}

async function actualizarMoto() {
    const id = document.getElementById('upd-id').value;
    const moto = { modelo: document.getElementById('upd-modelo').value, cilindrada: document.getElementById('upd-cilindrada').value, precio: parseFloat(document.getElementById('upd-precio').value), anio: parseInt(document.getElementById('upd-anio').value), marca: { id: document.getElementById('upd-marca').value } };
    await fetch(`${API_URL}/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(moto) });
    alert("Moto actualizada");
    limpiarCampos('upd-');
}

async function eliminarMoto() {
    const id = document.getElementById('del-id').value;
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    alert("Moto eliminada");
    limpiarCampos('del-');
}

// --- OTRAS ENTIDADES (ORIGINAL) ---
async function crearCliente() {
    const cliente = { nombre: document.getElementById('cli-nombre').value, apellido: document.getElementById('cli-apellido').value, email: document.getElementById('cli-email').value };
    await fetch(CLIENTE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cliente) });
    alert("Cliente registrado");
    limpiarCampos('cli-');
}

async function crearAccesorio() {
    const acc = { nombre: document.getElementById('acc-nombre').value, precio: parseFloat(document.getElementById('acc-precio').value), stock: parseInt(document.getElementById('acc-stock').value) };
    await fetch(ACCESORIO_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(acc) });
    alert("Accesorio registrado");
    limpiarCampos('acc-');
}

async function crearVenta() {
    const venta = { fecha: document.getElementById('vta-fecha').value, precioFinal: parseFloat(document.getElementById('vta-precio').value), cliente: { id: document.getElementById('vta-cliente').value }, moto: { id: document.getElementById('vta-moto').value } };
    await fetch(VENTA_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(venta) });
    alert("Venta registrada");
    limpiarCampos('vta-');
}

// --- NUEVAS FUNCIONES MAESTRAS (UNIFICADAS) ---

async function listarGeneral() {
    const tipo = document.getElementById('tipo-listar').value;
    const resDiv = document.getElementById('lista-contenido');
    
    if (!tipo) return;

    try {
        const urlCompleta = `${API_BASE}/${tipo}`;
console.log("URL de petición:", urlCompleta); 
const res = await fetch(urlCompleta);
        const datos = await res.json();
        
        if (datos.length === 0) {
            resDiv.innerHTML = "<p>No hay registros disponibles.</p>";
            return;
        }

        let columnas = Object.keys(datos[0]);
        let html = `<table class="tabla-inventario"><thead><tr>`;
        columnas.forEach(col => html += `<th>${col.toUpperCase()}</th>`);
        html += `</tr></thead><tbody>`;

        datos.forEach(item => {
            html += `<tr>`;
            columnas.forEach(col => {
                let valor = item[col];
                if (typeof valor === 'object' && valor !== null) {
                    valor = valor.nombre || valor.modelo || valor.id || "N/A";
                }
                html += `<td>${valor}</td>`;
            });
            html += `</tr>`;
        });
        
        html += `</tbody></table>`;
        resDiv.innerHTML = html;
        
    } catch (e) {
        resDiv.innerHTML = "<p style='color:red;'>Error al cargar los datos.</p>";
    }
}

async function actualizarGeneral() {
    const tipo = document.getElementById('tipo-actualizar').value;
    const id = document.getElementById('upd-id').value;
    if(!id) return alert("Ingresa un ID");
    alert(`Funcionalidad para actualizar ${tipo} con ID ${id} lista para implementar.`);
}

async function eliminarGeneral() {
    const tipo = document.getElementById('tipo-eliminar').value;
    const id = document.getElementById('del-id').value;
    if(!id) return alert("Ingresa un ID");
    await fetch(`${API_BASE}/${tipo}/${id}`, { method: 'DELETE' });
    alert("Registro eliminado correctamente");
    limpiarCampos('del-');
}

// --- LÓGICA DE CONTROL DE FORMULARIOS UNIFICADOS ---

function cambiarFormularioRegistro() {
    // Obtenemos el valor seleccionado en el nuevo select de registrar
    const tipo = document.getElementById('tipo-registro').value;
    
    // Ocultamos todos los formularios que tengan la clase 'form-registro'
    document.querySelectorAll('.form-registro').forEach(f => f.classList.add('oculto'));
    
    // Mostramos solo el formulario que coincide con el ID formado (ej: form-moto)
    const formularioVisible = document.getElementById(`form-${tipo}`);
    if (formularioVisible) {
        formularioVisible.classList.remove('oculto');
    }

    // Si el usuario selecciona "venta", cargamos automáticamente los datos de clientes y motos
    if (tipo === 'venta') {
        cargarDatosVenta();
    }
}

// Función auxiliar para cargar los selects de la vista Venta dinámicamente
async function cargarDatosVenta() {
    const resCli = await fetch(CLIENTE_URL);
    const clientes = await resCli.json();
    const selCli = document.getElementById('vta-cliente');
    selCli.innerHTML = '<option value="">Seleccione Cliente</option>';
    // Fíjate en los backticks (`) al principio y al final:
    clientes.forEach(c => selCli.innerHTML += `<option value="${c.id}">${c.nombre} ${c.apellido}</option>`);

    const resMot = await fetch(API_URL);
    const motos = await resMot.json();
    const selMoto = document.getElementById('vta-moto');
    selMoto.innerHTML = '<option value="">Seleccione Moto</option>';
    // Fíjate en los backticks (`) al principio y al final:
    motos.forEach(m => selMoto.innerHTML += `<option value="${m.id}">${m.modelo}</option>`);
}
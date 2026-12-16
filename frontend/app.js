let usuarioActual = null;
let html5QrCode = null;
let modoEscaneo = null;
let prestamoPendiente = null;
let fisicoPendiente = null;

const $ = id => document.getElementById(id);

function notif(msg, tipo = 'exito') {
  const n = document.createElement('div');
  n.className = `notificacion ${tipo}`;
  n.textContent = msg;
  $('notificaciones').appendChild(n);
  setTimeout(() => n.remove(), 4000);
}

// === AUTH TABS ===
document.querySelectorAll('.auth-tabs .tab-btn').forEach(b => b.onclick = () => {
  document.querySelectorAll('.auth-tabs .tab-btn').forEach(x => x.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  $(`form-${b.dataset.tab}`).classList.add('active');
});

$('form-login').onsubmit = async e => {
  e.preventDefault();
  try {
    const r = await fetch('/api/auth/login', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ matricula: $('login-matricula').value, password: $('login-password').value })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    localStorage.setItem('token', d.token);
    localStorage.setItem('usuario', JSON.stringify(d.usuario));
    iniciarApp();
  } catch (err) { $('mensaje-login').textContent = `❌ ${err.message}`; $('mensaje-login').className = 'mensaje error'; }
};

$('form-registro').onsubmit = async e => {
  e.preventDefault();
  try {
    const r = await fetch('/api/auth/registro', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        matricula: $('reg-matricula').value, nombre: $('reg-nombre').value,
        password: $('reg-password').value, email: $('reg-email').value,
        carrera: $('reg-carrera').value, grupo: $('reg-grupo').value
      })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    $('mensaje-registro').textContent = `✅ ${d.message}. Ya puedes iniciar sesión.`;
    $('mensaje-registro').className = 'mensaje exito';
    $('form-registro').reset();
  } catch (err) { $('mensaje-registro').textContent = `❌ ${err.message}`; $('mensaje-registro').className = 'mensaje error'; }
};

$('btn-logout').onclick = () => { localStorage.clear(); location.reload(); };

// === INICIO ===
function iniciarApp() {
  const token = localStorage.getItem('token');
  const u = JSON.parse(localStorage.getItem('usuario'));
  if (!token || !u) { $('pantalla-auth').style.display = 'flex'; $('app-principal').style.display = 'none'; return; }
  usuarioActual = u;
  $('pantalla-auth').style.display = 'none';
  $('app-principal').style.display = 'block';
  $('usuario-info').textContent = `${u.nombre} (${u.rol})`;
  
  if (u.rol === 'admin') {
    $('panel-admin').style.display = 'block';
    $('sec-solicitar').style.display = 'none';
    cargarFisicos();
    cargarUsuarios();
  } else {
    $('panel-admin').style.display = 'none';
    $('matricula').value = u.matricula;
    $('matricula').readOnly = true;
  }
  cargarTiposEquipos();
  cargarPrestamos();
  cargarInventario();
  cargarPerfil(); // ✅ Cargar datos del perfil al iniciar
}

async function cargarTiposEquipos() {
  const r = await fetch('/api/equipos');
  const tipos = await r.json();
  const opts = '<option value="">Selecciona tipo...</option>' + tipos.map(t => `<option value="${t.id}">${t.nombre}</option>`).join('');
  $('equipo-tipo').innerHTML = opts;
  $('fisico-tipo').innerHTML = opts;
}

async function cargarInventario() {
  const r = await fetch('/api/inventario');
  const datos = await r.json();
  window._inventario = datos;
  renderizarInventario();
}

function renderizarInventario() {
  const filtro = ($('filtro')?.value || '').toLowerCase();
  const lista = $('lista-inventario');
  if (!lista) return;
  const datos = window._inventario || [];
  const filtrados = datos.filter(d => d.nombre.toLowerCase().includes(filtro));
  lista.innerHTML = filtrados.length ? '' : '<li>No se encontraron coincidencias</li>';
  filtrados.forEach(item => {
    const li = document.createElement('li');
    const clase = item.disponibles === 0 ? 'SOLICITADO' : (item.disponibles <= item.total / 2 ? 'ENTREGADO' : 'DEVUELTO');
    li.innerHTML = `<span>${item.nombre}</span><span class="estado ${clase}">${item.disponibles} / ${item.total}</span>`;
    lista.appendChild(li);
  });
}

$('filtro')?.addEventListener('input', renderizarInventario);

async function cargarPrestamos() {
  const r = await fetch('/api/prestamos', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
  const prestamos = await r.json();
  const lista = $('lista-prestamos');
  lista.innerHTML = prestamos.length ? '' : '<li>No hay préstamos</li>';
  prestamos.forEach(p => {
    const li = document.createElement('li');
    li.innerHTML = `<div><strong>${p.tipo_nombre}</strong> ${p.serie ? `(${p.serie})` : '(Pendiente)'}<br><small>${p.matricula} · <span class="estado ${p.estado}">${p.estado}</span></small>${p.incidencia ? `<br><small class="incidencia-tag">⚠️ ${p.incidencia}</small>` : ''}</div>`;
    lista.appendChild(li);
  });
}

// === SOLICITAR ===
$('form-prestamo').onsubmit = async e => {
  e.preventDefault();
  $('mensaje-error').textContent = '';
  try {
    const r = await fetch('/api/prestamos', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
      body: JSON.stringify({ matricula: $('matricula').value, equipo_id: parseInt($('equipo-tipo').value), fecha_limite: $('fecha-limite').value })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    $('qr-imagen').src = d.qrImage;
    $('pin-numero').textContent = d.pin;
    $('seccion-qr').style.display = 'block';
    notif('✅ Solicitud creada. Muestra el QR o PIN al admin.');
    cargarPrestamos();
    cargarInventario();
  } catch (err) { $('mensaje-error').textContent = err.message; }
};
$('btn-cerrar-qr').onclick = () => $('seccion-qr').style.display = 'none';

// === ESCÁNER ===
$('btn-modo-entrega').onclick = () => iniciarEscaneo('entrega');
$('btn-modo-devolucion').onclick = () => iniciarEscaneo('devolucion');

function iniciarEscaneo(modo) {
  modoEscaneo = modo;
  prestamoPendiente = null;
  fisicoPendiente = null;
  $('checklist-container').style.display = 'none';
  $('escaner-status').textContent = modo === 'entrega' ? '📷 Escanea QR o ingresa PIN...' : '📷 Escanea QR o ingresa serie...';
  $('escaner-status').style.background = modo === 'entrega' ? '#fef3c7' : '#dbeafe';
  
  if (modo === 'entrega') {
    $('input-pin-container').style.display = 'block';
    $('input-serie-container').style.display = 'none';
    $('pin-manual').value = '';
  } else {
    $('input-pin-container').style.display = 'none';
    $('input-serie-container').style.display = 'block';
    $('serie-manual').value = '';
  }
  $('btn-validar-manual').style.display = 'block';
  
  if (html5QrCode) html5QrCode.stop().then(() => html5QrCode.clear()).catch(()=>{});
  html5QrCode = new Html5Qrcode("reader");
  html5QrCode.start({ facingMode: "environment" }, { fps: 10, qrbox: 250 }, onScanSuccess, () => {}).catch(err => notif('Error cámara: ' + err, 'error'));
}

$('btn-validar-manual').onclick = async () => {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

  if (modoEscaneo === 'entrega') {
    const pin = $('pin-manual').value.trim();
    if (pin.length !== 6) { notif('❌ El PIN debe tener 6 dígitos', 'error'); return; }
    if (!fisicoPendiente) { notif('⚠️ Primero escanea o ingresa la serie del equipo físico', 'error'); return; }
    try {
      const r = await fetch('/api/prestamos/entregar', { method: 'POST', headers, body: JSON.stringify({ prestamo_pin: pin, fisico_qr: fisicoPendiente }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      notif(`✅ ${d.message}`, 'exito');
      prestamoPendiente = null; fisicoPendiente = null;
      $('pin-manual').value = ''; $('serie-manual').value = '';
      $('escaner-status').textContent = '🎉 Entrega completa.';
      cargarPrestamos(); cargarInventario(); cargarFisicos();
    } catch (err) { notif(`❌ ${err.message}`, 'error'); }
  } else if (modoEscaneo === 'devolucion') {
    const serie = $('serie-manual').value.trim();
    if (!serie) { notif('❌ Ingresa la serie del equipo', 'error'); return; }
    try {
      const r = await fetch('/api/prestamos/devolver', { method: 'POST', headers, body: JSON.stringify({ fisico_serie: serie, incidencia: $('incidencia-texto').value }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      notif(`✅ ${d.message}`, 'exito');
      fisicoPendiente = null; $('serie-manual').value = '';
      $('checklist-container').style.display = 'none';
      $('escaner-status').textContent = 'Selecciona un modo para continuar.';
      cargarPrestamos(); cargarInventario(); cargarFisicos();
    } catch (err) { notif(`❌ ${err.message}`, 'error'); }
  }
};

async function onScanSuccess(decodedText) {
  try {
    const data = JSON.parse(decodedText);
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

    if (modoEscaneo === 'entrega') {
      if (data.type === 'prestamo') {
        prestamoPendiente = decodedText;
        $('escaner-status').textContent = '✅ Alumno validado. Ahora escanea o ingresa la serie del equipo físico...';
      } else if (data.type === 'fisico') {
        fisicoPendiente = decodedText;
        $('escaner-status').textContent = '✅ Equipo detectado. Ahora ingresa el PIN del alumno...';
      }
      if (prestamoPendiente && fisicoPendiente) {
        const r = await fetch('/api/prestamos/entregar', { method: 'POST', headers, body: JSON.stringify({ prestamo_qr: prestamoPendiente, fisico_qr: fisicoPendiente }) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        notif(`✅ ${d.message}`, 'exito');
        prestamoPendiente = null; fisicoPendiente = null;
        $('pin-manual').value = ''; $('serie-manual').value = '';
        $('escaner-status').textContent = '🎉 Entrega completa.';
        cargarPrestamos(); cargarInventario(); cargarFisicos();
      }
    } else if (modoEscaneo === 'devolucion') {
      if (data.type === 'fisico') {
        fisicoPendiente = decodedText;
        $('escaner-status').textContent = '✅ Equipo detectado. Completa el checklist o confirma.';
        $('checklist-container').style.display = 'block';
        html5QrCode.stop().then(() => html5QrCode.clear());
      } else {
        notif('❌ QR no válido. Escanea el QR del equipo físico.', 'error');
      }
    }
  } catch (err) { notif(`❌ ${err.message}`, 'error'); }
}

$('btn-confirmar-devolucion').onclick = async () => {
  if (!fisicoPendiente) return;
  const token = localStorage.getItem('token');
  try {
    const r = await fetch('/api/prestamos/devolver', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ fisico_qr: fisicoPendiente, incidencia: $('incidencia-texto').value })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    notif(`✅ ${d.message}`);
    fisicoPendiente = null; $('checklist-container').style.display = 'none';
    $('incidencia-texto').value = '';
    $('escaner-status').textContent = 'Selecciona un modo para continuar.';
    cargarPrestamos(); cargarInventario(); cargarFisicos();
  } catch (err) { notif(`❌ ${err.message}`, 'error'); }
};

// === ADMIN: EQUIPOS FÍSICOS ===
async function cargarFisicos() {
  const r = await fetch('/api/equipos-fisicos', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
  const fisicos = await r.json();
  const lista = $('lista-fisicos');
  lista.innerHTML = fisicos.length ? '' : '<li>No hay equipos físicos registrados</li>';
  fisicos.forEach(f => {
    const li = document.createElement('li');
    const estadoClase = f.estado === 'DISPONIBLE' ? 'DEVUELTO' : 'ENTREGADO';
    li.innerHTML = `<div><strong>${f.tipo_nombre}</strong> · ${f.marca} ${f.modelo}<br><small>Serie: ${f.serie} · <span class="estado ${estadoClase}">${f.estado}</span></small></div>`;
    lista.appendChild(li);
  });
}

$('form-fisico').onsubmit = async e => {
  e.preventDefault();
  const token = localStorage.getItem('token');
  try {
    const r = await fetch('/api/equipos-fisicos', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ equipo_id: parseInt($('fisico-tipo').value), serie: $('fisico-serie').value, marca: $('fisico-marca').value, modelo: $('fisico-modelo').value })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    $('qr-fisico-img').src = d.qrImage;
    $('qr-fisico-result').style.display = 'block';
    notif('✅ Equipo físico registrado');
    cargarFisicos(); cargarInventario();
  } catch (err) { notif(`❌ ${err.message}`, 'error'); }
};

// === ADMIN: ALUMNOS ===
async function cargarUsuarios() {
  const r = await fetch('/api/usuarios', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
  const usuarios = await r.json();
  const lista = $('lista-usuarios');
  lista.innerHTML = usuarios.length ? '' : '<li>No hay usuarios</li>';
  usuarios.forEach(u => {
    const li = document.createElement('li');
    li.innerHTML = `<div><strong>${u.matricula}</strong> · ${u.nombre} · ${u.rol === 'admin' ? '👑 Admin' : '👨‍🎓 Alumno'}<br><small>${u.carrera} · Grupo ${u.grupo}</small></div>`;
    lista.appendChild(li);
  });
}

$('form-alumno-admin').onsubmit = async e => {
  e.preventDefault();
  const token = localStorage.getItem('token');
  try {
    const r = await fetch('/api/usuarios', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ matricula: $('adm-matricula').value, nombre: $('adm-nombre').value, password: $('adm-password').value, carrera: $('adm-carrera').value, grupo: $('adm-grupo').value, email: $('adm-email').value })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    $('mensaje-alumno-admin').textContent = `✅ ${d.message}`;
    $('mensaje-alumno-admin').className = 'mensaje exito';
    $('form-alumno-admin').reset();
    cargarUsuarios();
  } catch (err) { $('mensaje-alumno-admin').textContent = `❌ ${err.message}`; $('mensaje-alumno-admin').className = 'mensaje error'; }
};

// === ADMIN: HISTORIAL ===
async function cargarHistorial() {
  const r = await fetch('/api/historial', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
  const h = await r.json();
  const lista = $('lista-historial');
  lista.innerHTML = h.length ? '' : '<li>Sin historial</li>';
  h.forEach(p => {
    const li = document.createElement('li');
    li.innerHTML = `<div><strong>${p.tipo_nombre}</strong> (${p.serie || 'N/A'})<br><small>${p.matricula} · <span class="estado ${p.estado}">${p.estado}</span>${p.incidencia ? `<span class="incidencia-tag">⚠️ ${p.incidencia}</span>` : ''}</small></div>`;
    lista.appendChild(li);
  });
}

// === ✅ PERFIL / CONFIGURACIÓN ===
document.querySelectorAll('.perfil-tab-btn').forEach(b => b.onclick = () => {
  document.querySelectorAll('.perfil-tab-btn').forEach(x => x.classList.remove('active'));
  document.querySelectorAll('.perfil-content').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  $(`perfil-${b.dataset.perfil}`).classList.add('active');
  if (b.dataset.perfil === 'historial') cargarHistorialPersonal();
  if (b.dataset.perfil === 'datos') cargarPerfil();
});

async function cargarPerfil() {
  const token = localStorage.getItem('token');
  const r = await fetch('/api/auth/perfil', { headers: { 'Authorization': `Bearer ${token}` } });
  const u = await r.json();
  $('perfil-matricula').value = u.matricula || '';
  $('perfil-nombre').value = u.nombre || '';
  $('perfil-email').value = u.email || '';
  $('perfil-carrera').value = u.carrera || '';
  $('perfil-grupo').value = u.grupo || '';
  $('perfil-rol').value = u.rol === 'admin' ? '👑 Administrador' : '👨‍🎓 Alumno';
}

$('form-perfil').onsubmit = async e => {
  e.preventDefault();
  const token = localStorage.getItem('token');
  try {
    const r = await fetch('/api/auth/perfil', {
      method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ nombre: $('perfil-nombre').value, email: $('perfil-email').value, carrera: $('perfil-carrera').value, grupo: $('perfil-grupo').value })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    $('mensaje-perfil').textContent = `✅ ${d.message}`;
    $('mensaje-perfil').className = 'mensaje exito';
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    usuario.nombre = $('perfil-nombre').value;
    localStorage.setItem('usuario', JSON.stringify(usuario));
    $('usuario-info').textContent = `${usuario.nombre} (${usuario.rol})`;
  } catch (err) { $('mensaje-perfil').textContent = `❌ ${err.message}`; $('mensaje-perfil').className = 'mensaje error'; }
};

$('form-password').onsubmit = async e => {
  e.preventDefault();
  const nueva = $('pass-nueva').value;
  const confirmar = $('pass-confirmar').value;
  if (nueva !== confirmar) {
    $('mensaje-password').textContent = '❌ Las contraseñas nuevas no coinciden';
    $('mensaje-password').className = 'mensaje error';
    return;
  }
  const token = localStorage.getItem('token');
  try {
    const r = await fetch('/api/auth/cambiar-password', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ passwordActual: $('pass-actual').value, passwordNueva: nueva })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    $('mensaje-password').textContent = `✅ ${d.message}`;
    $('mensaje-password').className = 'mensaje exito';
    $('form-password').reset();
  } catch (err) { $('mensaje-password').textContent = `❌ ${err.message}`; $('mensaje-password').className = 'mensaje error'; }
};

async function cargarHistorialPersonal() {
  const token = localStorage.getItem('token');
  const r = await fetch('/api/historial', { headers: { 'Authorization': `Bearer ${token}` } });
  const h = await r.json();
  const lista = $('lista-historial-personal');
  lista.innerHTML = h.length ? '' : '<li>Aún no tienes préstamos</li>';
  h.forEach(p => {
    const li = document.createElement('li');
    li.innerHTML = `<div><strong>${p.tipo_nombre}</strong> ${p.serie ? `(${p.serie})` : ''}<br><small><span class="estado ${p.estado}">${p.estado}</span> · ${new Date(p.fecha_solicitud).toLocaleDateString('es-MX')}${p.incidencia ? ` · <span class="incidencia-tag">⚠️ ${p.incidencia}</span>` : ''}</small></div>`;
    lista.appendChild(li);
  });
}

// === TABS ADMIN ===
document.querySelectorAll('.admin-tabs .tab-btn').forEach(b => b.onclick = () => {
  document.querySelectorAll('.admin-tabs .tab-btn').forEach(x => x.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  $(`tab-${b.dataset.tab}`).classList.add('active');
  if (b.dataset.tab === 'historial') cargarHistorial();
});

iniciarApp();
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const { initDatabase, dbAll, dbGet, dbRun, getLastId } = require('./database');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'fes-aragon-laboratorio-2026-secret-key';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// === MIDDLEWARE ===
const verificarToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No autenticado' });
  try { req.usuario = jwt.verify(token, JWT_SECRET); next(); } 
  catch (err) { res.status(403).json({ error: 'Token inválido' }); }
};
const soloAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'admin') return res.status(403).json({ error: 'Se requiere rol de administrador' });
  next();
};

// === AUTH ===
app.post('/api/auth/login', (req, res) => {
  const { matricula, password } = req.body;
  const u = dbGet("SELECT * FROM usuarios WHERE matricula = ?", [matricula]);
  if (!u || !bcrypt.compareSync(password, u.password)) return res.status(401).json({ error: 'Credenciales incorrectas' });
  const token = jwt.sign({ matricula: u.matricula, nombre: u.nombre, rol: u.rol }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, usuario: { matricula: u.matricula, nombre: u.nombre, rol: u.rol, email: u.email } });
});

app.post('/api/auth/registro', (req, res) => {
  const { matricula, nombre, password, carrera, grupo, email } = req.body;
  try {
    const hp = bcrypt.hashSync(password, 10);
    dbRun("INSERT INTO usuarios (matricula, nombre, password, rol, carrera, grupo, email) VALUES (?, ?, ?, 'alumno', ?, ?, ?)",
      [matricula, nombre, hp, carrera||'', grupo||'', email||'']);
    res.json({ message: 'Registrado. Ya puedes iniciar sesión.' });
  } catch (e) { res.status(400).json({ error: 'Matrícula ya existe' }); }
});

// ✅ PERFIL - Obtener datos
app.get('/api/auth/perfil', verificarToken, (req, res) => {
  const u = dbGet("SELECT matricula, nombre, rol, carrera, grupo, email FROM usuarios WHERE matricula = ?", [req.usuario.matricula]);
  res.json(u);
});

// ✅ PERFIL - Actualizar datos
app.put('/api/auth/perfil', verificarToken, (req, res) => {
  const { nombre, carrera, grupo, email } = req.body;
  dbRun("UPDATE usuarios SET nombre = ?, carrera = ?, grupo = ?, email = ? WHERE matricula = ?",
    [nombre, carrera||'', grupo||'', email||'', req.usuario.matricula]);
  res.json({ message: 'Perfil actualizado' });
});

// ✅ CAMBIAR CONTRASEÑA
app.post('/api/auth/cambiar-password', verificarToken, (req, res) => {
  const { passwordActual, passwordNueva } = req.body;
  const u = dbGet("SELECT * FROM usuarios WHERE matricula = ?", [req.usuario.matricula]);
  if (!bcrypt.compareSync(passwordActual, u.password)) return res.status(400).json({ error: 'Contraseña actual incorrecta' });
  if (passwordNueva.length < 6) return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres' });
  const hp = bcrypt.hashSync(passwordNueva, 10);
  dbRun("UPDATE usuarios SET password = ? WHERE matricula = ?", [hp, req.usuario.matricula]);
  res.json({ message: 'Contraseña actualizada correctamente' });
});

// === INVENTARIO ===
app.get('/api/inventario', (req, res) => {
  try {
    const rows = dbAll(`
      SELECT e.id, e.nombre, e.total,
        (SELECT COUNT(*) FROM equipos_fisicos ef WHERE ef.equipo_id = e.id AND ef.estado = 'DISPONIBLE') as disponibles
      FROM equipos e
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/equipos', (req, res) => res.json(dbAll("SELECT * FROM equipos")));

// === EQUIPOS FÍSICOS ===
app.get('/api/equipos-fisicos', verificarToken, soloAdmin, (req, res) => {
  const rows = dbAll(`SELECT ef.*, e.nombre as tipo_nombre FROM equipos_fisicos ef JOIN equipos e ON ef.equipo_id = e.id`);
  res.json(rows);
});

app.post('/api/equipos-fisicos', verificarToken, soloAdmin, async (req, res) => {
  try {
    const { equipo_id, serie, marca, modelo } = req.body;
    const qrData = JSON.stringify({ type: 'fisico', serie });
    dbRun("INSERT INTO equipos_fisicos (equipo_id, serie, marca, modelo, qr_data) VALUES (?, ?, ?, ?, ?)",
      [equipo_id, serie, marca, modelo, qrData]);
    const qrImage = await QRCode.toDataURL(qrData);
    res.json({ message: 'Equipo físico registrado', qrImage, serie });
  } catch (e) { res.status(400).json({ error: 'Serie duplicada' }); }
});

// === PRÉSTAMOS ===
app.post('/api/prestamos', verificarToken, async (req, res) => {
  try {
    const { matricula, equipo_id, fecha_limite } = req.body;
    if (req.usuario.rol === 'alumno' && matricula !== req.usuario.matricula) return res.status(403).json({ error: 'No autorizado' });
    const disponible = dbGet("SELECT COUNT(*) as count FROM equipos_fisicos WHERE equipo_id = ? AND estado = 'DISPONIBLE'", [equipo_id]);
    if (!disponible || disponible.count === 0) return res.status(400).json({ error: 'No hay unidades disponibles' });
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const qrId = uuidv4();
    const qrData = JSON.stringify({ type: 'prestamo', matricula, equipo_id, pin, id: qrId });
    dbRun("INSERT INTO prestamos (matricula, equipo_id, fecha_limite, estado, pin, qr_data, fecha_solicitud) VALUES (?, ?, ?, 'SOLICITADO', ?, ?, ?)",
      [matricula, equipo_id, fecha_limite, pin, qrData, new Date().toISOString()]);
    const qrImage = await QRCode.toDataURL(qrData);
    res.json({ id: getLastId(), pin, qrImage, message: 'Solicitud creada' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/prestamos', verificarToken, (req, res) => {
  let q = `SELECT p.*, ef.serie, ef.marca, ef.modelo, e.nombre as tipo_nombre 
           FROM prestamos p 
           LEFT JOIN equipos_fisicos ef ON p.equipo_fisico_id = ef.id 
           JOIN equipos e ON p.equipo_id = e.id`;
  const params = [];
  if (req.usuario.rol === 'alumno') { q += ' WHERE p.matricula = ?'; params.push(req.usuario.matricula); }
  res.json(dbAll(q, params));
});

app.post('/api/prestamos/entregar', verificarToken, soloAdmin, (req, res) => {
  try {
    const { prestamo_qr, prestamo_pin, fisico_qr } = req.body;
    let prestamo = null;
    if (prestamo_qr) {
      prestamo = dbGet("SELECT * FROM prestamos WHERE qr_data = ? AND estado = 'SOLICITADO'", [prestamo_qr]);
      if (!prestamo) return res.status(404).json({ error: 'Solicitud no encontrada' });
    } else if (prestamo_pin) {
      prestamo = dbGet("SELECT * FROM prestamos WHERE pin = ? AND estado = 'SOLICITADO'", [prestamo_pin]);
      if (!prestamo) return res.status(404).json({ error: 'PIN no válido' });
    } else {
      return res.status(400).json({ error: 'Debe proporcionar QR o PIN' });
    }
    const fData = JSON.parse(fisico_qr);
    const fisico = dbGet("SELECT * FROM equipos_fisicos WHERE serie = ? AND estado = 'DISPONIBLE'", [fData.serie]);
    if (!fisico) return res.status(400).json({ error: 'Equipo no disponible' });
    if (fisico.equipo_id !== prestamo.equipo_id) return res.status(400).json({ error: 'Equipo no coincide con el tipo solicitado' });
    dbRun("UPDATE prestamos SET equipo_fisico_id = ?, estado = 'ENTREGADO', fecha_entrega = ? WHERE id = ?",
      [fisico.id, new Date().toISOString(), prestamo.id]);
    dbRun("UPDATE equipos_fisicos SET estado = 'PRESTADO' WHERE id = ?", [fisico.id]);
    res.json({ message: `Entrega exitosa: ${fisico.serie} → ${prestamo.matricula}` });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/prestamos/devolver', verificarToken, soloAdmin, (req, res) => {
  try {
    const { fisico_qr, fisico_serie, incidencia } = req.body;
    let serie = fisico_qr ? JSON.parse(fisico_qr).serie : fisico_serie;
    const prestamo = dbGet(`SELECT p.* FROM prestamos p JOIN equipos_fisicos ef ON p.equipo_fisico_id = ef.id WHERE ef.serie = ? AND p.estado = 'ENTREGADO'`, [serie]);
    if (!prestamo) return res.status(404).json({ error: 'No hay préstamo activo para este equipo' });
    if (incidencia && incidencia.trim() !== '') {
      dbRun("INSERT INTO incidencias (prestamo_id, descripcion, fecha) VALUES (?, ?, ?)",
        [prestamo.id, incidencia, new Date().toISOString()]);
    }
    dbRun("UPDATE prestamos SET estado = 'DEVUELTO', fecha_devolucion = ? WHERE id = ?",
      [new Date().toISOString(), prestamo.id]);
    dbRun("UPDATE equipos_fisicos SET estado = 'DISPONIBLE' WHERE id = ?", [prestamo.equipo_fisico_id]);
    res.json({ message: 'Devolución registrada', matricula: prestamo.matricula });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/historial', verificarToken, (req, res) => {
  let q = `SELECT p.*, ef.serie, e.nombre as tipo_nombre, i.descripcion as incidencia 
           FROM prestamos p 
           LEFT JOIN equipos_fisicos ef ON p.equipo_fisico_id = ef.id 
           JOIN equipos e ON p.equipo_id = e.id
           LEFT JOIN incidencias i ON p.id = i.prestamo_id`;
  const params = [];
  if (req.usuario.rol === 'alumno') { q += ' WHERE p.matricula = ?'; params.push(req.usuario.matricula); }
  res.json(dbAll(q, params));
});

// === USUARIOS (ADMIN) ===
app.get('/api/usuarios', verificarToken, soloAdmin, (req, res) => res.json(dbAll("SELECT matricula, nombre, rol, carrera, grupo, email FROM usuarios")));
app.post('/api/usuarios', verificarToken, soloAdmin, (req, res) => {
  const { matricula, nombre, password, carrera, grupo, email } = req.body;
  try {
    const hp = bcrypt.hashSync(password, 10);
    dbRun("INSERT INTO usuarios (matricula, nombre, password, rol, carrera, grupo, email) VALUES (?, ?, ?, 'alumno', ?, ?, ?)",
      [matricula, nombre, hp, carrera||'', grupo||'', email||'']);
    res.json({ message: 'Usuario creado' });
  } catch (e) { res.status(400).json({ error: 'Matrícula duplicada' }); }
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../frontend/index.html')));

initDatabase().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor en http://localhost:${PORT}`);
    console.log(`📋 Admin: ADMIN001 / admin123`);
    console.log(`👨‍🎓 Alumno: 422132095 / 123456`);
  });
});
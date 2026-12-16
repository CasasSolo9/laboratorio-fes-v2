const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'lab.db');
let db;

async function initDatabase() {
  const SQL = await initSqlJs();
  
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
    console.log('Base de datos existente cargada.');
  } else {
    db = new SQL.Database();
    console.log('Nueva base de datos creada.');
  }

  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    matricula TEXT UNIQUE, nombre TEXT, password TEXT,
    rol TEXT DEFAULT 'alumno', carrera TEXT, grupo TEXT, email TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS equipos (
    id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT UNIQUE, total INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS equipos_fisicos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    equipo_id INTEGER, serie TEXT UNIQUE, marca TEXT, modelo TEXT,
    estado TEXT DEFAULT 'DISPONIBLE', qr_data TEXT,
    FOREIGN KEY(equipo_id) REFERENCES equipos(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS prestamos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    matricula TEXT, equipo_id INTEGER, equipo_fisico_id INTEGER,
    cantidad INTEGER DEFAULT 1, fecha_limite TEXT,
    estado TEXT DEFAULT 'SOLICITADO', pin TEXT, qr_data TEXT,
    fecha_solicitud TEXT, fecha_entrega TEXT, fecha_devolucion TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS incidencias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    prestamo_id INTEGER, descripcion TEXT, fecha TEXT
  )`);

  // === DATOS DE PRUEBA ===
  const countEquipos = db.exec("SELECT COUNT(*) as c FROM equipos")[0];
  if (!countEquipos || countEquipos.values[0][0] === 0) {
    const stmt = db.prepare("INSERT INTO equipos (nombre, total) VALUES (?, ?)");
    stmt.run(['Laptop', 5]);
    stmt.run(['Proyector', 2]);
    stmt.run(['Tableta', 4]);
    stmt.run(['Monitor', 3]);
    stmt.run(['Osciloscopio', 6]);
    stmt.run(['Multímetro', 10]);
    stmt.run(['Fuente de poder', 4]);
    stmt.run(['Cautín', 8]);
    stmt.free();
    console.log('✅ 8 tipos de equipo cargados.');
  }

  const countFisicos = db.exec("SELECT COUNT(*) as c FROM equipos_fisicos")[0];
  if (!countFisicos || countFisicos.values[0][0] === 0) {
    const stmt = db.prepare("INSERT INTO equipos_fisicos (equipo_id, serie, marca, modelo, estado, qr_data) VALUES (?, ?, ?, ?, 'DISPONIBLE', ?)");
    const equipos = [
      { id: 1, tipo: 'LP', marca: 'Dell', modelo: 'Latitude 5420', cant: 5 },
      { id: 2, tipo: 'PR', marca: 'Epson', modelo: 'PowerLite X50', cant: 2 },
      { id: 3, tipo: 'TB', marca: 'Samsung', modelo: 'Galaxy Tab S7', cant: 4 },
      { id: 4, tipo: 'MO', marca: 'LG', modelo: '24MK430H', cant: 3 },
      { id: 5, tipo: 'OS', marca: 'Tektronix', modelo: 'TBS1102', cant: 6 },
      { id: 6, tipo: 'MU', marca: 'Fluke', modelo: '17B+', cant: 10 },
      { id: 7, tipo: 'FP', marca: 'BK Precision', modelo: '1671A', cant: 4 },
      { id: 8, tipo: 'CA', marca: 'Weller', modelo: 'WLC2', cant: 8 }
    ];
    equipos.forEach(e => {
      for (let i = 1; i <= e.cant; i++) {
        const serie = `${e.tipo}-${String(i).padStart(3, '0')}`;
        const qr = JSON.stringify({ type: 'fisico', serie });
        stmt.run([e.id, serie, e.marca, e.modelo, qr]);
      }
    });
    stmt.free();
    console.log('✅ 42 equipos físicos registrados.');
  }

  const countAdmin = db.exec("SELECT COUNT(*) as c FROM usuarios WHERE rol='admin'")[0];
  if (!countAdmin || countAdmin.values[0][0] === 0) {
    const hp = bcrypt.hashSync('admin123', 10);
    db.run("INSERT INTO usuarios (matricula, nombre, password, rol, carrera, grupo, email) VALUES (?,?,?,?,?,?,?)",
      ['ADMIN001', 'Administrador del Sistema', hp, 'admin', 'Administración', 'N/A', 'admin@fes.unam.mx']);
  }

  const countAlumnos = db.exec("SELECT COUNT(*) as c FROM usuarios WHERE rol='alumno'")[0];
  if (!countAlumnos || countAlumnos.values[0][0] === 0) {
    const hp = bcrypt.hashSync('123456', 10);
    const stmt = db.prepare("INSERT INTO usuarios (matricula, nombre, password, rol, carrera, grupo, email) VALUES (?,?,?,?,?,?,?)");
    stmt.run(['422132095', 'Hernández Cruz José Luis', hp, 'alumno', 'Ing. en Computación', 'EB11', 'jose@unam.mx']);
    stmt.run(['422132096', 'García López María', hp, 'alumno', 'Ing. en Computación', 'EB11', 'maria@unam.mx']);
    stmt.run(['422132097', 'Rodríguez Pérez Juan', hp, 'alumno', 'Ing. en Computación', 'EB11', 'juan@unam.mx']);
    stmt.run(['422132098', 'Martínez Sánchez Ana', hp, 'alumno', 'Ing. en Computación', 'EB11', 'ana@unam.mx']);
    stmt.run(['422132099', 'López Ramírez Carlos', hp, 'alumno', 'Ing. en Computación', 'EB11', 'carlos@unam.mx']);
    stmt.free();
    console.log('✅ 5 alumnos de prueba cargados (contraseña: 123456).');
  }

  saveDatabase();
  console.log('✅ Base de datos inicializada correctamente.');
}

function saveDatabase() {
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}
function dbAll(sql, params = []) {
  const stmt = db.prepare(sql); stmt.bind(params);
  const res = []; while (stmt.step()) res.push(stmt.getAsObject()); stmt.free(); return res;
}
function dbGet(sql, params = []) {
  const stmt = db.prepare(sql); stmt.bind(params);
  if (stmt.step()) { const r = stmt.getAsObject(); stmt.free(); return r; } stmt.free(); return null;
}
function dbRun(sql, params = []) { db.run(sql, params); saveDatabase(); return db.getRowsModified(); }
function getLastId() { const r = db.exec("SELECT last_insert_rowid() as id")[0]; return r ? r.values[0][0] : null; }

module.exports = { initDatabase, dbAll, dbGet, dbRun, getLastId, saveDatabase };
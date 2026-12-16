# 📄 README.md Completo y Profesional

Copia todo este contenido en tu archivo `README.md` en la raíz del proyecto `laboratorio-fes-v2`:

```markdown
# 🔬 Sistema de Control de Laboratorio - FES Aragón

[![UNAM](https://img.shields.io/badge/UNAM-FES_Aragón-00205B?style=for-the-badge&logo=unam&logoColor=white)](https://www.aragon.unam.mx/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-Académica-FFC72C?style=for-the-badge)]()

> **Sistema profesional de gestión de préstamos de equipo de laboratorio** con autenticación, control de equipos físicos mediante QR, verificación por PIN, registro de incidencias y panel administrativo completo.

---

## 📋 Información Académica

| Campo | Detalle |
|-------|---------|
| **Institución** | Universidad Nacional Autónoma de México (UNAM) |
| **Facultad** | Facultad de Estudios Superiores Aragón |
| **Materia** | Programación Web 2 |
| **Profesor** | Mtro. Aaron Velasco Agustin |
| **Alumno** | Hernández Cruz José Luis |
| **Matrícula** | 422132095 |
| **Grupo** | EB11 |
| **Fecha** | 15 de diciembre de 2026 |
| **Tipo de entrega** | Examen Extraordinario |

---

## 🎯 Descripción del Proyecto

Sistema web completo para el control de préstamos de equipo en laboratorios universitarios. Permite a los alumnos solicitar préstamos de equipo (laptops, proyectores, osciloscopios, etc.) y a los administradores gestionar el inventario físico, verificar entregas mediante QR o PIN, registrar incidencias y mantener un historial completo de operaciones.

### ✨ Características Principales

- 🔐 **Autenticación segura** con JWT y contraseñas hasheadas (bcrypt)
- 📱 **Verificación dual**: QR dinámico + PIN de 6 dígitos
- 🏷️ **Control de equipos físicos** con serie única por unidad
- 📷 **Escáner QR integrado** usando la cámara del dispositivo
- ⌨️ **Entrada manual** por PIN o serie (alternativa al QR)
- ✅ **Checklist de devolución** con registro de incidencias
- 👤 **Panel de perfil** para cambiar contraseña y editar datos
- 📊 **Historial completo** por usuario y global (admin)
- 🎨 **Diseño responsivo** con colores oficiales UNAM (azul #00205B y dorado #FFC72C)
- 🐳 **Despliegue con Docker** para portabilidad total

---

## 🖥️ Requisitos del Sistema

### Software Necesario (Instalar en este orden)

| # | Programa | Versión mínima | ¿Para qué sirve? | Descarga |
|---|----------|----------------|------------------|----------|
| 1 | **Git** | 2.30+ | Control de versiones | [git-scm.com](https://git-scm.com/downloads) |
| 2 | **Docker Desktop** | 20.10+ | Contenedores (NO instalar Node.js) | [docker.com](https://www.docker.com/products/docker-desktop) |
| 3 | **Navegador moderno** | Último | Chrome, Edge o Firefox | [google.com/chrome](https://www.google.com/chrome/) |

> ⚠️ **IMPORTANTE**: NO es necesario instalar Node.js ni npm en la computadora. Todo corre dentro del contenedor Docker.

### Requisitos de Hardware

- **RAM**: 4 GB mínimo (8 GB recomendado)
- **Disco**: 2 GB de espacio libre
- **CPU**: Cualquier procesador de 64 bits
- **Cámara web** (opcional): Para usar el escáner QR desde el navegador

### Sistemas Operativos Compatibles

- ✅ Windows 10/11 (Home, Pro, Enterprise)
- ✅ macOS 11+ (Intel y Apple Silicon)
- ✅ Linux (Ubuntu 20.04+, Fedora, Debian)

---

## 🚀 Instalación Paso a Paso

### Paso 1: Clonar el repositorio

```bash
git clone https://github.com/CasasSolo9/laboratorio-fes-v2.git
cd laboratorio-fes-v2
```

### Paso 2: Verificar que Docker esté corriendo

```bash
docker --version
docker-compose --version
```

Deberías ver algo como:
```
Docker version 24.0.7, build afdd53b
Docker Compose version v2.21.0
```

### Paso 3: Construir la imagen Docker

```bash
docker build -t lab-fes-v2 .
```

> ⏱️ La primera vez tarda 2-3 minutos (descarga Node.js 18-slim). Las siguientes veces es casi instantáneo.

### Paso 4: Iniciar el contenedor

```bash
docker run -p 3000:3000 lab-fes-v2
```

### Paso 5: Abrir el sistema

Abre tu navegador en: **http://localhost:3000**

> 💡 **Tip**: Si ves la página en blanco o sin estilos, presiona `Ctrl + Shift + R` para forzar la recarga y limpiar caché.

---

## 👥 Credenciales de Prueba

El sistema incluye usuarios precargados para pruebas inmediatas:

### 🔑 Administrador

| Campo | Valor |
|-------|-------|
| **Matrícula** | `ADMIN001` |
| **Contraseña** | `admin123` |
| **Permisos** | Todos (gestión completa) |

### 🎓 Alumnos de Prueba

| Matrícula | Nombre | Contraseña | Carrera | Grupo |
|-----------|--------|------------|---------|-------|
| `422132095` | Hernández Cruz José Luis | `123456` | Ing. en Computación | EB11 |
| `422132096` | García López María | `123456` | Ing. en Computación | EB11 |
| `422132097` | Rodríguez Pérez Juan | `123456` | Ing. en Computación | EB11 |
| `422132098` | Martínez Sánchez Ana | `123456` | Ing. en Computación | EB11 |
| `422132099` | López Ramírez Carlos | `123456` | Ing. en Computación | EB11 |

---

## 📦 Inventario Inicial

El sistema se carga con **8 tipos de equipo** y **42 unidades físicas** registradas:

| Tipo de Equipo | Cantidad | Marcas registradas |
|----------------|----------|---------------------|
| 💻 Laptop | 5 | Dell Latitude 5420 |
| 📽️ Proyector | 2 | Epson PowerLite X50 |
| 📱 Tableta | 4 | Samsung Galaxy Tab S7 |
| 🖥️ Monitor | 3 | LG 24MK430H |
| 🔬 Osciloscopio | 6 | Tektronix TBS1102 |
| 📏 Multímetro | 10 | Fluke 17B+ |
| ⚡ Fuente de poder | 4 | BK Precision 1671A |
| 🔧 Cautín | 8 | Weller WLC2 |

Cada unidad física tiene su **número de serie único** (ej: `LP-001`, `LP-002`, ..., `CA-008`) y su **código QR** para identificación.

---

## 🎮 Guía de Uso

### 🎓 Flujo del Alumno

1. **Iniciar sesión** con matrícula y contraseña
2. Ir a **"📝 Solicitar Préstamo"**
3. Seleccionar tipo de equipo y fecha límite
4. El sistema genera un **QR + PIN de 6 dígitos**
5. Mostrar el QR o decir el PIN al administrador en el laboratorio
6. Recibir el equipo físico específico
7. Al terminar, devolver el equipo al administrador
8. Consultar su **historial personal** en "👤 Mi Perfil → 📜 Mi Historial"

### 🔑 Flujo del Administrador

#### Entrega de Equipo (2 pasos)

1. Entrar al **"Panel Administrativo → 📷 Escáner"**
2. Clic en **"🟢 Modo: ENTREGA"**
3. **Paso 1**: Escanear el QR del alumno **O** ingresar su PIN manualmente
4. **Paso 2**: Escanear el QR del equipo físico **O** ingresar la serie manualmente
5. El sistema valida y vincula al alumno con esa unidad específica

#### Devolución de Equipo

1. Clic en **"🔵 Modo: DEVOLUCIÓN"**
2. Escanear el QR del equipo físico **O** ingresar la serie
3. Completar el **checklist de devolución**:
   - ☑️ Enciende correctamente
   - ☑️ Tiene todos los accesorios
   - ☑️ Sin daños físicos nuevos
4. Si hay daños, describir la **incidencia** en el campo de texto
5. Clic en **"Confirmar Devolución"**

#### Gestión de Equipos Físicos

1. Ir a **"📦 Equipos Físicos"**
2. Llenar el formulario: tipo, serie, marca, modelo
3. El sistema genera un **QR para imprimir y pegar** en el equipo
4. El equipo queda registrado y disponible para préstamo

#### Gestión de Alumnos

1. Ir a **"👥 Alumnos"**
2. Registrar nuevos alumnos con matrícula, nombre, contraseña, carrera, grupo y email
3. Ver lista completa de usuarios registrados

---

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────┐
│                    DOCKER CONTAINER                      │
│                                                          │
│  ┌──────────────────────┐    ┌──────────────────────┐   │
│  │    FRONTEND          │    │    BACKEND           │   │
│  │  (HTML/CSS/JS)       │◄──►│  (Node.js + Express) │   │
│  │                      │    │                      │   │
│  │  • Login/Registro    │    │  • Autenticación JWT │   │
│  │  • Inventario        │    │  • API REST          │   │
│  │  • Escáner QR        │    │  • bcrypt (hash)     │   │
│  │  • Panel Admin       │    │  • QR Code gen       │   │
│  │  • Perfil usuario    │    │                      │   │
│  └──────────────────────┘    └──────────┬───────────┘   │
│                                         │                │
│                              ┌──────────▼───────────┐   │
│                              │   SQLite (sql.js)    │   │
│                              │                      │   │
│                              │  • usuarios          │   │
│                              │  • equipos           │   │
│                              │  • equipos_fisicos   │   │
│                              │  • prestamos         │   │
│                              │  • incidencias       │   │
│                              └──────────────────────┘   │
└─────────────────────────────────────────────────────────┘
         ▲
         │ HTTP (puerto 3000)
         │
┌────────┴────────┐
│   NAVEGADOR     │
│  (Chrome/Edge)  │
└─────────────────┘
```

---

## 📁 Estructura del Proyecto

```
laboratorio-fes-v2/
│
├── backend/                    # Servidor y base de datos
│   ├── package.json           # Dependencias Node.js
│   ├── database.js            # Esquema de BD + datos de prueba
│   └── server.js              # API REST + autenticación
│
├── frontend/                   # Interfaz de usuario
│   ├── index.html             # Estructura HTML
│   ├── styles.css             # Estilos (colores UNAM)
│   ├── app.js                 # Lógica del cliente
│   └── unam.png               # (Opcional) Logo UNAM
│
├── Dockerfile                  # Configuración del contenedor
├── .dockerignore              # Archivos a excluir del build
└── README.md                  # Este archivo
```

---

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js 18** - Entorno de ejecución
- **Express.js 4.18** - Framework web
- **sql.js 1.9** - SQLite compilado a WebAssembly (sin dependencias nativas)
- **bcryptjs 2.4** - Hash de contraseñas
- **jsonwebtoken 9.0** - Tokens de autenticación
- **qrcode 1.5** - Generación de códigos QR
- **uuid 9.0** - Identificadores únicos

### Frontend
- **HTML5** - Estructura semántica
- **CSS3** - Estilos con variables CSS (custom properties)
- **JavaScript ES6+** - Lógica asíncrona con async/await y Fetch API
- **html5-qrcode 2.3** - Escáner QR en el navegador

### Infraestructura
- **Docker** - Contenedorización
- **Dockerfile** - Imagen basada en `node:18-slim`

---

## 🔌 Endpoints de la API

### Autenticación
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/login` | Iniciar sesión |
| POST | `/api/auth/registro` | Registrar nuevo alumno |
| GET | `/api/auth/perfil` | Obtener datos del perfil |
| PUT | `/api/auth/perfil` | Actualizar perfil |
| POST | `/api/auth/cambiar-password` | Cambiar contraseña |

### Inventario
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/inventario` | Ver inventario con disponibilidad |
| GET | `/api/equipos` | Catálogo de tipos de equipo |
| GET | `/api/equipos-fisicos` | Lista de equipos físicos (admin) |
| POST | `/api/equipos-fisicos` | Registrar equipo físico (admin) |

### Préstamos
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/prestamos` | Solicitar préstamo |
| GET | `/api/prestamos` | Ver préstamos (filtrado por rol) |
| POST | `/api/prestamos/entregar` | Entregar equipo (admin) |
| POST | `/api/prestamos/devolver` | Devolver equipo (admin) |
| GET | `/api/historial` | Historial de préstamos |

### Usuarios (Admin)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/usuarios` | Lista de usuarios |
| POST | `/api/usuarios` | Crear nuevo usuario |

---

## 🗄️ Esquema de la Base de Datos

### Tabla `usuarios`
```sql
id, matricula (UNIQUE), nombre, password (hash bcrypt),
rol ('admin' | 'alumno'), carrera, grupo, email
```

### Tabla `equipos` (catálogo de tipos)
```sql
id, nombre (UNIQUE), total
```

### Tabla `equipos_fisicos` (unidades individuales)
```sql
id, equipo_id (FK), serie (UNIQUE), marca, modelo,
estado ('DISPONIBLE' | 'PRESTADO'), qr_data (JSON)
```

### Tabla `prestamos`
```sql
id, matricula, equipo_id, equipo_fisico_id,
cantidad, fecha_limite,
estado ('SOLICITADO' | 'ENTREGADO' | 'DEVUELTO'),
pin (6 dígitos), qr_data (JSON),
fecha_solicitud, fecha_entrega, fecha_devolucion
```

### Tabla `incidencias`
```sql
id, prestamo_id (FK), descripcion, fecha
```

---

## 🔐 Seguridad Implementada

1. **Contraseñas hasheadas** con bcrypt (10 rondas de sal)
2. **Tokens JWT** con expiración de 24 horas
3. **Middleware de autenticación** en rutas protegidas
4. **Control de roles**: alumnos solo ven sus datos, admin ve todo
5. **Validación de permisos**: alumnos no pueden hacer préstamos para otros
6. **Validación de disponibilidad**: no se puede prestar más de lo existente
7. **Verificación de equipo físico**: el QR del equipo debe coincidir con el tipo solicitado

---

## 🐳 Comandos Docker Útiles

```bash
# Construir imagen
docker build -t lab-fes-v2 .

# Correr contenedor
docker run -p 3000:3000 lab-fes-v2

# Correr en segundo plano (detached)
docker run -d -p 3000:3000 lab-fes-v2

# Ver contenedores activos
docker ps

# Detener contenedor
docker stop $(docker ps -q)

# Eliminar contenedores
docker rm $(docker ps -aq)

# Ver logs del contenedor
docker logs <nombre_contenedor>

# Entrar al contenedor (para debugging)
docker exec -it <nombre_contenedor> sh

# Eliminar imagen
docker rmi lab-fes-v2

# Limpiar todo (cuidado: borra todo)
docker system prune -a
```

---

## 🔄 Reiniciar la Base de Datos

Si quieres volver a los datos de prueba originales:

```bash
# 1. Detener el contenedor
docker stop $(docker ps -q)
docker rm $(docker ps -aq)

# 2. Borrar la base de datos
rm backend/lab.db

# 3. Reconstruir y correr
docker build -t lab-fes-v2 .
docker run -p 3000:3000 lab-fes-v2
```

> ⚠️ **Advertencia**: Esto elimina TODOS los datos creados (usuarios nuevos, préstamos, incidencias).

---

## 🧪 Casos de Prueba

### Prueba 1: Flujo completo de préstamo
1. Entrar como alumno `422132095` / `123456`
2. Solicitar préstamo de "Laptop" para mañana
3. Copiar el PIN (ej: `482917`)
4. Salir y entrar como admin `ADMIN001` / `admin123`
5. Ir a Escáner → Modo ENTREGA
6. Ingresar PIN `482917` manualmente
7. Ingresar serie `LP-001` manualmente
8. Clic en "Validar Manualmente"
9. Verificar que el préstamo aparezca como "ENTREGADO"

### Prueba 2: Devolución con incidencia
1. Como admin, ir a Modo DEVOLUCIÓN
2. Ingresar serie `LP-001`
3. Desmarcar "Sin daños físicos nuevos"
4. Escribir incidencia: "Pantalla con rayón en esquina superior derecha"
5. Confirmar devolución
6. Verificar en historial que aparezca la incidencia

### Prueba 3: Cambio de contraseña
1. Como alumno, ir a "👤 Mi Perfil → 🔐 Cambiar Contraseña"
2. Ingresar contraseña actual: `123456`
3. Nueva contraseña: `nueva123`
4. Confirmar: `nueva123`
5. Salir e intentar entrar con la nueva contraseña

---

## 🐛 Solución de Problemas Comunes

### ❌ "Port 3000 is already allocated"
```bash
docker stop $(docker ps -q)
docker rm $(docker ps -aq)
```

### ❌ "Exec format error" o "invalid ELF header"
Causa: `node_modules` de Windows dentro del contenedor Linux.
Solución: Asegúrate de que `.dockerignore` contenga `node_modules` y reconstruye:
```bash
docker build --no-cache -t lab-fes-v2 .
```

### ❌ Página en blanco o sin estilos
- Presiona `Ctrl + Shift + R` (recarga forzada)
- O abre en ventana de incógnito (`Ctrl + Shift + N`)

### ❌ "Cannot find module 'sql.js'"
Reconstruye la imagen:
```bash
docker rmi lab-fes-v2
docker build -t lab-fes-v2 .
```

### ❌ La cámara no funciona en el escáner
- Usa `https://` o `localhost` (no `127.0.0.1`)
- Permite el acceso a la cámara en el navegador
- Prueba con Chrome o Edge (mejor soporte que Firefox)

---

## 📊 Métricas del Proyecto

| Métrica | Valor |
|---------|-------|
| Líneas de código (backend) | ~450 |
| Líneas de código (frontend) | ~600 |
| Líneas de CSS | ~350 |
| Endpoints API | 14 |
| Tablas en BD | 5 |
| Equipos físicos precargados | 42 |
| Usuarios de prueba | 6 |
| Tiempo de build Docker | ~2 min (primera vez) |
| Tamaño de imagen Docker | ~180 MB |

---

## 📝 Notas de Desarrollo

- El sistema usa **sql.js** en lugar de **sqlite3** nativo para evitar problemas de compatibilidad entre arquitecturas (x86 vs ARM) en Docker.
- Los códigos QR se generan en el backend con la librería `qrcode` y se envían como Data URL (base64) al frontend.
- El escáner QR del frontend usa `html5-qrcode` que accede a la cámara vía WebRTC.
- Las contraseñas se hashean con **bcrypt** (10 rondas) antes de guardarse.
- Los tokens JWT expiran en **24 horas** por seguridad.
- El sistema está diseñado para ser **portable**: funciona en cualquier computadora con Docker instalado.

---

## 🎓 Aprendizajes del Proyecto

Este proyecto demuestra competencias en:

- ✅ Desarrollo Full-Stack (Frontend + Backend + Base de Datos)
- ✅ Autenticación y autorización con JWT
- ✅ Hashing seguro de contraseñas con bcrypt
- ✅ API REST con Express.js
- ✅ Contenedorización con Docker
- ✅ Uso de SQLite embebido (sql.js)
- ✅ Generación y lectura de códigos QR
- ✅ Diseño responsivo con CSS moderno
- ✅ JavaScript asíncrono (async/await, Fetch API)
- ✅ Arquitectura de software escalable

---

## 📄 Licencia

Proyecto académico desarrollado para la materia de **Programación Web 2** de la **FES Aragón, UNAM**. Uso exclusivamente educativo.

---

## 📞 Contacto

**Hernández Cruz José Luis**  
Matrícula: 422132095  
correo: luishernandez95@aragon.unam.mx
Grupo: EB11  
FES Aragón - UNAM  
Programación Web 2 - Diciembre 2026

---

<div align="center">

**Hecho con ❤️ en la FES Aragón, UNAM**

[![UNAM](https://img.shields.io/badge/UNAM-Universidad_Nacional_Autónoma_de_México-00205B?style=for-the-badge)](https://www.unam.mx/)

</div>
```

---


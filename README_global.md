# Task Manager — Prueba Técnica Full Stack

Aplicación full stack para gestión de tareas con autenticación, usuarios, roles y tareas. El proyecto está dividido en dos partes claramente separadas:

- **Backend**: Flask + SQLAlchemy + PostgreSQL
- **Frontend**: React + Vite + Axios + Bootstrap

La solución prioriza una arquitectura simple, mantenible y fácil de correr desde un clon limpio.

---

## Tecnologías usadas

### Backend
- Python 3.12+
- Flask
- Flask-SQLAlchemy
- Flask-Migrate
- Flask-CORS
- PostgreSQL
- psycopg2-binary
- bcrypt
- PyJWT
- python-dotenv

### Frontend
- React 18
- Vite
- Axios
- Bootstrap 5
- Bootstrap Icons

---

## Estructura general del proyecto

```bash
proyecto_mejorado/
├── Backend/
└── Frontend/
```

El backend y el frontend están separados por completo para mantener responsabilidades claras y facilitar el desarrollo, pruebas y despliegue.

---

## Estructura del backend

```bash
Backend/
├── app/
│   ├── __init__.py
│   ├── config.py
│   ├── extensions.py
│   ├── blueprints/
│   │   ├── auth.py
│   │   ├── users.py
│   │   └── tasks.py
│   ├── models/
│   │   ├── user.py
│   │   └── task.py
│   └── utils/
│       ├── auth_middleware.py
│       └── validators.py
├── run.py
├── requirements.txt
├── .env
└── .env.example
```

### Archivos importantes del backend

- **`app/__init__.py`**: crea la app Flask, registra extensiones, blueprints, manejadores de error y el comando CLI `db-init`.
- **`app/config.py`**: centraliza configuración por entorno y la conexión a PostgreSQL.
- **`app/extensions.py`**: instancia global de `db` y `migrate`.
- **`app/models/user.py`**: define `Rol` y `User`, incluyendo relaciones y serialización JSON.
- **`app/models/task.py`**: define `Task`, enums de estado/prioridad, timestamps y relación con usuario.
- **`app/blueprints/auth.py`**: login y registro con JWT.
- **`app/blueprints/users.py`**: listado, creación y actualización de usuarios.
- **`app/blueprints/tasks.py`**: CRUD de tareas, filtros, paginación, ordenamiento y permisos.
- **`app/utils/auth_middleware.py`**: middleware JWT y control de rol administrador.
- **`app/utils/validators.py`**: validación de campos obligatorios y enums válidos.
- **`run.py`**: punto de entrada del servidor.

---

## Estructura del frontend

```bash
Frontend/
├── src/
│   ├── api/
│   │   ├── client.js
│   │   ├── auth.js
│   │   ├── users.js
│   │   └── tasks.js
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Badge.jsx
│   │   │   ├── ErrorBanner.jsx
│   │   │   ├── Paginacion.jsx
│   │   │   ├── SkeletonCard.jsx
│   │   │   └── Spinner.jsx
│   │   ├── EditTaskModal.jsx
│   │   ├── FilterBar.jsx
│   │   ├── StatusSelect.jsx
│   │   ├── TaskCard.jsx
│   │   ├── TaskDetailModal.jsx
│   │   ├── TaskForm.jsx
│   │   └── TaskList.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   ├── useTasks.js
│   │   └── useUsers.js
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── TasksPage.jsx
│   │   ├── UsersListPage.jsx
│   │   └── CreateUserPage.jsx
│   ├── utils/
│   │   ├── constants.jsx
│   │   └── formatDate.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── vite.config.js
├── package.json
└── package-lock.json
```

### Archivos importantes del frontend

- **`src/api/client.js`**: instancia de Axios, manejo automático del token y normalización de errores.
- **`src/context/AuthContext.jsx`**: estado global de autenticación y sesión local.
- **`src/hooks/useTasks.js`**: lógica central de tareas, carga, filtros, actualización optimista y borrado.
- **`src/hooks/useUsers.js`**: carga de usuarios para selects y filtros.
- **`src/pages/LoginPage.jsx`**: login y registro.
- **`src/pages/TasksPage.jsx`**: pantalla principal de tareas.
- **`src/pages/UsersListPage.jsx`**: listado y administración de usuarios.
- **`src/pages/CreateUserPage.jsx`**: creación de usuarios por administrador.
- **`src/components/TaskForm.jsx`**: formulario de creación de tareas.
- **`src/components/TaskCard.jsx`**: tarjeta individual con acciones.
- **`src/components/StatusSelect.jsx`**: cambio inline de estado.
- **`src/components/FilterBar.jsx`**: filtros y ordenamiento.
- **`src/components/TaskDetailModal.jsx`**: vista detallada de una tarea.
- **`src/components/ui/*`**: piezas reutilizables de interfaz.
- **`src/utils/constants.jsx`**: configuración visual de estados, prioridades y tabs.
- **`src/utils/formatDate.jsx`**: formato amigable de fechas.

---

## Arquitectura y criterio de desarrollo

La estructura del backend se organizó con **blueprints** para separar las responsabilidades por dominio: autenticación, usuarios y tareas. Esta decisión permite mantener el código modular, facilitar el mantenimiento y evitar archivos monolíticos con demasiada lógica mezclada.

Los **modelos** viven separados de las rutas para que la definición de la base de datos, las relaciones y la serialización estén aisladas del manejo HTTP. A su vez, los **utils** concentran validaciones y middleware reutilizable, evitando duplicación de lógica entre endpoints.

En el frontend, la separación entre **pages**, **components**, **hooks**, **api** y **context** ayuda a mantener el estado controlado y la UI más fácil de leer. La lógica de negocio de tareas se centraliza en `useTasks`, mientras que los componentes se enfocan en renderizar y disparar acciones.

---

## Modelo de datos

### Roles
- `id`
- `nombre`

### Users
- `id`
- `name`
- `email`
- `password_hash`
- `activo`
- `rol_id`
- `created_at`

### Tasks
- `id`
- `title`
- `description`
- `status` (`pending`, `in_progress`, `done`)
- `priority` (`low`, `medium`, `high`)
- `user_id`
- `created_at`
- `updated_at`

Relaciones:
- Un rol tiene muchos usuarios.
- Un usuario tiene muchas tareas.
- Una tarea pertenece a un solo usuario.

---

## Autenticación y permisos

El sistema usa **JWT**.

- El login devuelve un token.
- El frontend guarda el token en `localStorage`.
- Axios lo adjunta automáticamente en cada request mediante interceptor.
- El backend valida el token con middleware y define permisos por rol.

Permisos principales:
- **Administrador**: puede ver y administrar usuarios, ver todas las tareas, crear tareas y editar cualquier campo.
- **Usuario**: puede ver sus propias tareas y cambiar el estado de sus tareas.

---

## Cómo correr el proyecto en local

### Requisitos previos
- Python 3.12 o superior
- Node.js 18 o superior
- PostgreSQL instalado y corriendo
- `pip` y `npm`

---

### 1. Configurar el backend

Ir a la carpeta del backend:

```bash
cd Backend
```

Crear entorno virtual:

```bash
py -3.12 -m venv venv
```

Activarlo en Windows:

```bash
venv\Scripts\activate
```

Instalar dependencias:

```bash
pip install -r requirements.txt
```

Crear el archivo `.env` a partir del ejemplo:

```bash
copy .env.example .env
```

Ejemplo de `.env`:

```env
DATABASE_URL=postgresql://postgres:TU_PASSWORD@localhost:5432/task_manager
FLASK_ENV=development
JWT_SECRET=clave_secreta_segura
```

Crear la base de datos en PostgreSQL:

```sql
CREATE DATABASE task_manager;
```

### Importante

El comando siguiente **crea las tablas** y además inserta los datos iniciales:

```bash
flask --app run db-init
```

Ese proceso deja precargado lo siguiente:

- **Datos iniciales: roles y usuario administrador creados.**
- **Email:** `admin@sistema.com`
- **Contraseña:** `admin123`

Levantar el backend:

```bash
flask --app run run --debug
```

El backend queda disponible en:

```bash
http://127.0.0.1:5000
```

---

### 2. Configurar el frontend

Abrir otra terminal y entrar al frontend:

```bash
cd Frontend
```

Instalar dependencias:

```bash
npm install
```

Levantar Vite:

```bash
npm run dev
```

La aplicación queda disponible en:

```bash
http://localhost:5173
```

---

## Flujo de uso

1. Se inicia sesión con el usuario administrador por defecto o con un usuario registrado.
2. El frontend guarda el token JWT y el usuario autenticado.
3. La vista principal permite listar, filtrar, crear, editar y borrar tareas según el rol.
4. Los formularios y acciones usan la API REST del backend.
5. Los cambios se reflejan sin recargar la página.

---

## Endpoints principales

### Autenticación
- `POST /api/auth/login`
- `POST /api/auth/registro`

### Usuarios
- `GET /api/users`
- `POST /api/users`
- `PATCH /api/users/<id>`

### Tareas
- `GET /api/tasks`
- `GET /api/tasks/<id>`
- `POST /api/tasks`
- `PATCH /api/tasks/<id>`
- `DELETE /api/tasks/<id>`

---

## Manejo de filtros, paginación y ordenamiento

El backend recibe query params y los traduce directamente a consultas SQLAlchemy.

Ejemplos:

```bash
/api/tasks?status=pending
/api/tasks?priority=high
/api/tasks?user_id=3
/api/tasks?status=pending&priority=high
```

También hay soporte para:
- `page`
- `limit`
- `sort`
- `order`

Esto permite escalar la lista sin cargar todos los registros en memoria.

---

## Notas del candidato

### Qué terminé
La aplicación quedó funcional con autenticación JWT, gestión de usuarios, listado y creación de tareas, filtros por estado/prioridad/usuario, edición inline de estado, paginación y vistas separadas para login, tareas, creación de usuarios y listado de usuarios.

### Qué dejé fuera y por qué
En el registro público de usuarios hubiera agregado un captcha y una confirmación por correo para reducir registros automatizados y mejorar la verificación de identidad. También, cuando el administrador crea un usuario, actualmente define la contraseña manualmente; lo ideal habría sido generar una contraseña temporal aleatoria, enviarla por correo con las instrucciones de acceso y obligar al usuario a cambiarla en su primer inicio de sesión.

### Qué haría diferente con más tiempo
Agregaría un flujo completo de recuperación y cambio de contraseña, protección adicional para el registro, pruebas automatizadas del backend y una capa más robusta de observabilidad y logging. También separaría aún más la lógica de negocio en servicios si el sistema creciera.

---

## Respuestas a las preguntas solicitadas

### 1. ¿Por qué estructuraste el backend de esa manera?
Lo estructuré con blueprints, modelos y utils separados para mantener una división clara de responsabilidades. Eso facilita leer el código, probarlo y agregar nuevas funcionalidades sin convertir el proyecto en un solo archivo grande difícil de mantener. Además, esta organización hace que Flask escale mejor cuando aparecen nuevos módulos o permisos.

### 2. ¿Cómo escalarías esto a 1 millón de tareas? ¿Qué cambiarías?
Primero optimizaría la base de datos con índices sobre los campos de filtrado y ordenamiento, además de paginación obligatoria y consultas más específicas. Después movería tareas pesadas a procesos asíncronos, usaría caching para consultas frecuentes y probablemente revisaría el modelo de lectura con vistas materializadas o endpoints dedicados para listados grandes.

### 3. ¿Qué es una cosa en tu código con la que no estás contento, pero no tuviste tiempo de arreglar?
Lo menos ideal es que parte de la lógica de validación y permisos todavía vive dentro de los blueprints en lugar de estar completamente desacoplada en servicios o capas de dominio. Funciona correctamente, pero con más tiempo lo movería a una arquitectura un poco más limpia para reducir el tamaño de las rutas.

### 4. Si tuvieras que agregar autenticación, ¿por dónde empezarías?
Empezaría definiendo el flujo completo de sesión: registro, login, refresco de token y cambio de contraseña. Después reforzaría los permisos por rol, agregaría protección a rutas sensibles y finalmente incorporaría recuperación de contraseña por correo y expiración de sesión más controlada.

---

## Buenas prácticas aplicadas

- Separación clara entre frontend y backend.
- Uso de blueprints en Flask.
- Respuestas JSON consistentes.
- Manejo centralizado de errores.
- Validaciones de entrada antes de llegar a la base de datos.
- JWT para autenticación.
- Actualizaciones optimistas en el frontend.
- Estados de carga, error y vacío en la UI.
- Uso de paginación y filtros desde el backend.
- Estructura modular en React con hooks y componentes reutilizables.

---

## Checklist de entrega

- [x] Repo público y funcional.
- [x] README actualizado.
- [x] Instrucciones claras para backend y frontend.
- [x] Sección de notas del candidato.
- [x] Respuestas a las preguntas técnicas.
- [x] Sin subir credenciales reales en archivos sensibles.
- [x] Proyecto ejecutable desde un clon limpio siguiendo este README.

---

## Observaciones finales

Para ejecutar correctamente el proyecto, asegúrate de que PostgreSQL esté encendido, que la base de datos `task_manager` exista y que el backend esté levantado antes de abrir el frontend. El frontend depende de la API para cargar usuarios, tareas y autenticación.

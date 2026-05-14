"""
Blueprint de usuarios.
Endpoints: GET /api/users, POST /api/users, PATCH /api/users/<id>
"""
import re
from flask import Blueprint, abort, jsonify, request, g
from sqlalchemy.exc import IntegrityError

from ..extensions import db
from ..models.user import Rol, User
from ..utils.validators import require_fields
from ..utils.auth_middleware import verificar_token, solo_admin
import bcrypt

users_bp = Blueprint("users", __name__)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

SORT_COLUMNS = {
    "name": User.name,
    "email": User.email,
    "created_at": User.created_at,
    "rol_id": User.rol_id,
    "activo": User.activo,
}


def _get_user_or_404(user_id: int) -> User:
    usuario = User.query.get(user_id)
    if usuario is None:
        abort(404, description=f"No se encontró el usuario con id {user_id}.")
    return usuario


# ---------------------------------------------------------------------------
# Listar usuarios — solo admin
# ---------------------------------------------------------------------------

@users_bp.get("/users")
@verificar_token
@solo_admin
def list_users():
    """GET /api/users — Listar todos los usuarios con paginación y ordenamiento."""
    # Paginación
    try:
        page = max(1, int(request.args.get("page", 1)))
        limit = min(100, max(1, int(request.args.get("limit", 20))))
    except ValueError:
        abort(400, description="Los parámetros 'page' y 'limit' deben ser números enteros positivos.")

    # Ordenamiento
    sort_param = request.args.get("sort", "created_at")
    order_param = request.args.get("order", "desc").lower()

    if sort_param not in SORT_COLUMNS:
        abort(400, description=f"Columna de ordenamiento inválida. Opciones válidas: {', '.join(SORT_COLUMNS.keys())}.")
    if order_param not in ("asc", "desc"):
        abort(400, description="El parámetro 'order' debe ser 'asc' o 'desc'.")

    col = SORT_COLUMNS[sort_param]
    orden = col.asc() if order_param == "asc" else col.desc()

    query = User.query.order_by(orden)

    # Filtro por estado activo
    activo_param = request.args.get("activo")
    if activo_param is not None:
        if activo_param.lower() not in ("true", "false"):
            abort(400, description="El parámetro 'activo' debe ser 'true' o 'false'.")
        query = query.filter(User.activo == (activo_param.lower() == "true"))

    total = query.count()
    usuarios = query.offset((page - 1) * limit).limit(limit).all()

    return jsonify({
        "datos": [u.to_dict() for u in usuarios],
        "paginacion": {
            "total": total,
            "page": page,
            "limit": limit,
            "paginas": (total + limit - 1) // limit,
        },
    }), 200


# ---------------------------------------------------------------------------
# Crear usuario — solo admin
# ---------------------------------------------------------------------------

@users_bp.post("/users")
@verificar_token
@solo_admin
def create_user():
    """POST /api/users — Crear un nuevo usuario (solo administrador)."""
    data = request.get_json(silent=True) or {}

    require_fields(data, ["name", "email", "password"])

    email = data["email"].strip().lower()
    name = data["name"].strip()
    password = data["password"]

    if len(name) < 2:
        abort(400, description="El nombre debe tener al menos 2 caracteres.")
    if not EMAIL_RE.match(email):
        abort(400, description="El formato del correo electrónico no es válido.")
    if len(password) < 6:
        abort(400, description="La contraseña debe tener al menos 6 caracteres.")

    # Verificar duplicado
    if User.query.filter_by(email=email).first():
        abort(409, description=f"Ya existe un usuario con el correo '{email}'.")

    rol_id = data.get("rol_id", 2)
    if not isinstance(rol_id, int) or rol_id not in (1, 2):
        abort(400, description="El rol_id debe ser 1 (administrador) o 2 (usuario).")

    if not Rol.query.get(rol_id):
        abort(400, description=f"El rol con id {rol_id} no existe.")

    salt = bcrypt.gensalt()
    password_hash = bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

    usuario = User(name=name, email=email, password_hash=password_hash, rol_id=rol_id, activo=True)
    db.session.add(usuario)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        abort(409, description=f"Ya existe un usuario con el correo '{email}'.")

    return jsonify(usuario.to_dict()), 201


# ---------------------------------------------------------------------------
# Habilitar / deshabilitar y cambiar rol — solo admin
# ---------------------------------------------------------------------------

@users_bp.patch("/users/<int:user_id>")
@verificar_token
@solo_admin
def update_user(user_id: int):
    """PATCH /api/users/<id> — Cambiar estado (activo/inactivo) o rol de un usuario."""
    usuario = _get_user_or_404(user_id)
    data = request.get_json(silent=True) or {}

    if not data:
        abort(400, description="El cuerpo de la solicitud no puede estar vacío.")

    # No permitir modificar al propio administrador
    if usuario.id == g.usuario_actual.id:
        abort(400, description="No puedes modificar tu propio usuario desde este endpoint.")

    if "activo" in data:
        if not isinstance(data["activo"], bool):
            abort(400, description="El campo 'activo' debe ser un valor booleano (true/false).")
        usuario.activo = data["activo"]

    if "rol_id" in data:
        rol_id = data["rol_id"]
        if not isinstance(rol_id, int) or rol_id not in (1, 2):
            abort(400, description="El rol_id debe ser 1 (administrador) o 2 (usuario).")
        if not Rol.query.get(rol_id):
            abort(400, description=f"El rol con id {rol_id} no existe.")
        usuario.rol_id = rol_id

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        abort(500, description="Error al actualizar el usuario.")

    return jsonify(usuario.to_dict()), 200

"""
Módulo de autenticación.
Endpoints: POST /api/auth/registro, POST /api/auth/login
"""
import os
import re
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from flask import Blueprint, abort, current_app, jsonify, request
from sqlalchemy.exc import IntegrityError

from ..extensions import db
from ..models.user import Rol, User
from ..utils.validators import require_fields

auth_bp = Blueprint("auth", __name__)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _hash_password(plain: str) -> str:
    """Genera un hash bcrypt de la contraseña en texto plano."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain.encode("utf-8"), salt).decode("utf-8")


def _check_password(plain: str, hashed: str) -> bool:
    """Verifica que la contraseña coincide con el hash almacenado."""
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def _generar_token(user: User) -> str:
    """Genera un JWT firmado con los datos del usuario."""
    payload = {
        "sub": user.id,
        "email": user.email,
        "rol_id": user.rol_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=8),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(
        payload,
        current_app.config["JWT_SECRET"],
        algorithm="HS256",
    )


# ---------------------------------------------------------------------------
# Registro
# ---------------------------------------------------------------------------

@auth_bp.post("/auth/registro")
def registro():
    """POST /api/auth/registro — Registrar un nuevo usuario con rol de usuario."""
    data = request.get_json(silent=True) or {}

    require_fields(data, ["name", "email", "password"])

    name = data["name"].strip()
    email = data["email"].strip().lower()
    password = data["password"]

    # Validaciones básicas
    if len(name) < 2:
        abort(400, description="El nombre debe tener al menos 2 caracteres.")
    if not EMAIL_RE.match(email):
        abort(400, description="El formato del correo electrónico no es válido.")
    if len(password) < 6:
        abort(400, description="La contraseña debe tener al menos 6 caracteres.")

    # Verificar duplicado de email
    if User.query.filter_by(email=email).first():
        abort(409, description=f"Ya existe un usuario con el correo '{email}'.")

    # Verificar que existe el rol de usuario (id=2)
    rol_usuario = Rol.query.get(2)
    if not rol_usuario:
        abort(500, description="Error de configuración: el rol de usuario no existe en la base de datos.")

    usuario = User(
        name=name,
        email=email,
        password_hash=_hash_password(password),
        rol_id=2,   # Rol usuario por defecto
        activo=True,
    )
    db.session.add(usuario)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        abort(409, description=f"Ya existe un usuario con el correo '{email}'.")

    token = _generar_token(usuario)
    return jsonify({
        "mensaje": "Usuario registrado correctamente.",
        "token": token,
        "usuario": usuario.to_dict(),
    }), 201


# ---------------------------------------------------------------------------
# Login
# ---------------------------------------------------------------------------

@auth_bp.post("/auth/login")
def login():
    """POST /api/auth/login — Autenticar usuario y devolver JWT."""
    data = request.get_json(silent=True) or {}

    require_fields(data, ["email", "password"])

    email = data["email"].strip().lower()
    password = data["password"]

    usuario = User.query.filter_by(email=email).first()

    # Mensaje genérico para no revelar si el correo existe
    if not usuario or not _check_password(password, usuario.password_hash):
        abort(401, description="Correo o contraseña incorrectos.")

    if not usuario.activo:
        abort(403, description="Tu cuenta está desactivada. Contacta al administrador.")

    token = _generar_token(usuario)
    return jsonify({
        "mensaje": "Inicio de sesión exitoso.",
        "token": token,
        "usuario": usuario.to_dict(),
    }), 200

"""
Middleware y decoradores de autenticación JWT.
"""
import jwt
from functools import wraps
from flask import abort, current_app, jsonify, request, g

from ..models.user import User


def _obtener_token_del_header():
    """Extrae el token del header Authorization: Bearer <token>."""
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header[7:]
    return None


def verificar_token(f):
    """Decorador: verifica que el JWT sea válido y carga el usuario en g.usuario_actual."""
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = _obtener_token_del_header()
        if not token:
            abort(401, description="Se requiere autenticación. Por favor inicia sesión.")

        try:
            payload = jwt.decode(
                token,
                current_app.config["JWT_SECRET"],
                algorithms=["HS256"],
            )
        except jwt.ExpiredSignatureError:
            abort(401, description="El token ha expirado. Por favor inicia sesión nuevamente.")
        except jwt.InvalidTokenError:
            abort(401, description="Token inválido. Por favor inicia sesión.")

        usuario = User.query.get(payload["sub"])
        if not usuario:
            abort(401, description="El usuario del token ya no existe.")
        if not usuario.activo:
            abort(403, description="Tu cuenta está desactivada. Contacta al administrador.")

        g.usuario_actual = usuario
        return f(*args, **kwargs)
    return wrapper


def solo_admin(f):
    """Decorador: permite acceso únicamente a usuarios con rol administrador (rol_id=1).
    Debe usarse DESPUÉS de @verificar_token."""
    @wraps(f)
    def wrapper(*args, **kwargs):
        if not hasattr(g, "usuario_actual") or g.usuario_actual.rol_id != 1:
            abort(403, description="No tienes permisos para realizar esta acción. Se requiere rol de administrador.")
        return f(*args, **kwargs)
    return wrapper

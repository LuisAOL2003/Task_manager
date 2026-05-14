from datetime import datetime, timezone

from ..extensions import db


class Rol(db.Model):
    """Tabla de roles del sistema."""
    __tablename__ = "roles"

    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(50), nullable=False, unique=True)

    # Relación: un rol tiene muchos usuarios
    usuarios = db.relationship("User", back_populates="rol", lazy="dynamic")

    def to_dict(self):
        return {
            "id": self.id,
            "nombre": self.nombre,
        }

    def __repr__(self):
        return f"<Rol id={self.id} nombre={self.nombre!r}>"


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(254), nullable=False, unique=True, index=True)

    # Contraseña encriptada (hash bcrypt)
    password_hash = db.Column(db.String(255), nullable=False)

    # Estado: True = activo, False = inactivo
    activo = db.Column(db.Boolean, nullable=False, default=True)

    # Rol del usuario (FK a tabla roles) — 1=admin, 2=usuario
    rol_id = db.Column(
        db.Integer,
        db.ForeignKey("roles.id", ondelete="RESTRICT"),
        nullable=False,
        default=2,
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    # Relación con rol
    rol = db.relationship("Rol", back_populates="usuarios")

    # Relación con tareas
    tasks = db.relationship(
        "Task",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="dynamic",
    )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "activo": self.activo,
            "rol_id": self.rol_id,
            "rol": self.rol.to_dict() if self.rol else None,
            "created_at": self.created_at.isoformat(),
        }

    def __repr__(self):
        return f"<User id={self.id} email={self.email!r}>"

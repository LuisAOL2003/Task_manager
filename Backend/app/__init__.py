import os
from flask import Flask, jsonify
from flask_cors import CORS

from .config import get_config
from .extensions import db, migrate


def create_app():
    app = Flask(__name__)
    app.config.from_object(get_config())

    # Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Registrar blueprints
    from .blueprints.auth import auth_bp
    from .blueprints.users import users_bp
    from .blueprints.tasks import tasks_bp

    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(users_bp, url_prefix="/api")
    app.register_blueprint(tasks_bp, url_prefix="/api")

    # Importar modelos para que Flask-Migrate los detecte
    from .models import user, task  # noqa: F401

    # Manejadores de error centralizados
    register_error_handlers(app)

    # Comando CLI: flask --app run db-init
    register_commands(app)

    return app


def register_error_handlers(app):
    @app.errorhandler(400)
    def solicitud_invalida(e):
        return jsonify({"error": str(e.description)}), 400

    @app.errorhandler(401)
    def no_autenticado(e):
        return jsonify({"error": str(e.description)}), 401

    @app.errorhandler(403)
    def sin_permisos(e):
        return jsonify({"error": str(e.description)}), 403

    @app.errorhandler(404)
    def no_encontrado(e):
        return jsonify({"error": str(e.description)}), 404

    @app.errorhandler(409)
    def conflicto(e):
        return jsonify({"error": str(e.description)}), 409

    @app.errorhandler(422)
    def no_procesable(e):
        return jsonify({"error": str(e.description)}), 422

    @app.errorhandler(500)
    def error_interno(e):
        db.session.rollback()
        return jsonify({"error": "Error interno del servidor."}), 500


def register_commands(app):
    @app.cli.command("db-init")
    def db_init():
        """Crear todas las tablas y sembrar datos iniciales."""
        db.create_all()
        _sembrar_datos_iniciales()
        print("Tablas creadas y datos iniciales insertados correctamente.")

    def _sembrar_datos_iniciales():
        from .models.user import Rol, User
        import bcrypt

        # Crear roles si no existen
        if not Rol.query.get(1):
            db.session.add(Rol(id=1, nombre="administrador"))
        if not Rol.query.get(2):
            db.session.add(Rol(id=2, nombre="usuario"))
        db.session.flush()

        # Crear admin por defecto si no existe
        if not User.query.filter_by(email="admin@sistema.com").first():
            salt = bcrypt.gensalt()
            password_hash = bcrypt.hashpw(b"admin123", salt).decode("utf-8")
            admin = User(
                name="Administrador",
                email="admin@sistema.com",
                password_hash=password_hash,
                rol_id=1,
                activo=True,
            )
            db.session.add(admin)

        db.session.commit()
        print("Datos iniciales: roles y usuario administrador creados.")
        print("  Email: admin@sistema.com | Contraseña: admin123")

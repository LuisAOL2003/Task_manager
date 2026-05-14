# Importar todos los modelos para que Flask-Migrate los detecte
from .user import User, Rol
from .task import Task, TaskStatus, TaskPriority

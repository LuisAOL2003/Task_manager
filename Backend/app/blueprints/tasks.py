"""
Blueprint de tareas.
Los endpoints de escritura requieren autenticación.
Los administradores pueden ver y gestionar todas las tareas.
Los usuarios solo pueden ver sus propias tareas y cambiar el estado.
"""
from datetime import datetime, timezone

from flask import Blueprint, abort, jsonify, request, g
from sqlalchemy.exc import SQLAlchemyError

from ..extensions import db
from ..models.task import Task, TaskPriority, TaskStatus
from ..models.user import User
from ..utils.validators import (
    VALID_PRIORITIES,
    VALID_STATUSES,
    require_fields,
    validate_enum,
)
from ..utils.auth_middleware import verificar_token, solo_admin

tasks_bp = Blueprint("tasks", __name__)

# Columnas permitidas para ordenamiento
SORT_COLUMNS = {
    "created_at": Task.created_at,
    "updated_at": Task.updated_at,
    "priority": Task.priority,
    "status": Task.status,
    "title": Task.title,
}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _get_task_or_404(task_id: int) -> Task:
    tarea = Task.query.get(task_id)
    if tarea is None:
        abort(404, description=f"No se encontró la tarea con id {task_id}.")
    return tarea


def _get_user_or_404(user_id: int) -> User:
    usuario = User.query.get(user_id)
    if usuario is None:
        abort(404, description=f"No se encontró el usuario con id {user_id}.")
    return usuario


# ---------------------------------------------------------------------------
# Listar tareas (admin ve todas; usuario solo las propias)
# ---------------------------------------------------------------------------

@tasks_bp.get("/tasks")
@verificar_token
def list_tasks():
    """
    GET /api/tasks
    Parámetros opcionales: status, priority, user_id, page, limit, sort, order
    - Administrador: puede ver todas las tareas y filtrar por cualquier usuario.
    - Usuario: solo ve sus propias tareas; puede filtrar por status y priority.
    """
    usuario_actual = g.usuario_actual
    es_admin = usuario_actual.rol_id == 1

    query = Task.query

    # Si es usuario normal, forzar filtro por su propio id
    if not es_admin:
        query = query.filter(Task.user_id == usuario_actual.id)
    else:
        # Solo el admin puede filtrar por user_id
        user_id_param = request.args.get("user_id")
        if user_id_param:
            if not user_id_param.isdigit():
                abort(400, description="El parámetro user_id debe ser un número entero positivo.")
            _get_user_or_404(int(user_id_param))
            query = query.filter(Task.user_id == int(user_id_param))

    # Filtros comunes (status, priority)
    status_param = request.args.get("status")
    if status_param:
        validate_enum(status_param, VALID_STATUSES, "status")
        query = query.filter(Task.status == TaskStatus(status_param))

    priority_param = request.args.get("priority")
    if priority_param:
        validate_enum(priority_param, VALID_PRIORITIES, "priority")
        query = query.filter(Task.priority == TaskPriority(priority_param))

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
    query = query.order_by(orden)

    total = query.count()
    tareas = query.offset((page - 1) * limit).limit(limit).all()

    return jsonify({
        "datos": [t.to_dict(include_user=True) for t in tareas],
        "paginacion": {
            "total": total,
            "page": page,
            "limit": limit,
            "paginas": (total + limit - 1) // limit,
        },
    }), 200


# ---------------------------------------------------------------------------
# Obtener una tarea con info del usuario
# ---------------------------------------------------------------------------

@tasks_bp.get("/tasks/<int:task_id>")
@verificar_token
def get_task(task_id: int):
    """GET /api/tasks/<id> — Obtener una tarea con la info de su usuario.
    Los usuarios solo pueden ver sus propias tareas."""
    tarea = _get_task_or_404(task_id)

    # Verificar permisos: usuario solo puede ver sus propias tareas
    usuario_actual = g.usuario_actual
    if usuario_actual.rol_id != 1 and tarea.user_id != usuario_actual.id:
        abort(403, description="No tienes permiso para ver esta tarea.")

    return jsonify(tarea.to_dict(include_user=True)), 200


# ---------------------------------------------------------------------------
# Crear tarea — solo admin
# ---------------------------------------------------------------------------

@tasks_bp.post("/tasks")
@verificar_token
@solo_admin
def create_task():
    """POST /api/tasks — Crear una nueva tarea (solo administrador)."""
    data = request.get_json(silent=True) or {}

    require_fields(data, ["title", "user_id"])

    title = data["title"].strip()
    if len(title) < 1:
        abort(400, description="El título no puede estar vacío.")

    user_id = data.get("user_id")
    if not isinstance(user_id, int) or user_id <= 0:
        abort(400, description="El user_id debe ser un número entero positivo.")
    _get_user_or_404(user_id)

    status_value = data.get("status", TaskStatus.PENDING.value)
    priority_value = data.get("priority", TaskPriority.MEDIUM.value)

    validate_enum(status_value, VALID_STATUSES, "status")
    validate_enum(priority_value, VALID_PRIORITIES, "priority")

    tarea = Task(
        title=title,
        description=data.get("description"),
        status=TaskStatus(status_value),
        priority=TaskPriority(priority_value),
        user_id=user_id,
    )
    db.session.add(tarea)

    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        abort(500, description="Error al guardar la tarea en la base de datos.")

    db.session.refresh(tarea)
    return jsonify(tarea.to_dict(include_user=True)), 201


# ---------------------------------------------------------------------------
# Actualizar tarea
# ---------------------------------------------------------------------------

@tasks_bp.patch("/tasks/<int:task_id>")
@verificar_token
def update_task(task_id: int):
    """
    PATCH /api/tasks/<id> — Actualizar campos de una tarea.
    - Administrador: puede editar cualquier campo de cualquier tarea.
    - Usuario: solo puede cambiar el status de sus propias tareas (pending/in_progress/done).
    """
    tarea = _get_task_or_404(task_id)
    data = request.get_json(silent=True) or {}
    usuario_actual = g.usuario_actual
    es_admin = usuario_actual.rol_id == 1

    if not data:
        abort(400, description="El cuerpo de la solicitud no puede estar vacío.")

    # Verificar que el usuario tenga acceso a esta tarea
    if not es_admin and tarea.user_id != usuario_actual.id:
        abort(403, description="No tienes permiso para modificar esta tarea.")

    # El usuario (no admin) solo puede cambiar el estado
    if not es_admin:
        campos_no_permitidos = set(data.keys()) - {"status"}
        if campos_no_permitidos:
            abort(403, description="Solo puedes cambiar el estado de tus tareas.")

        if "status" in data:
            validate_enum(data["status"], VALID_STATUSES, "status")
            tarea.status = TaskStatus(data["status"])
    else:
        # El admin puede editar todos los campos
        if "title" in data:
            title = data["title"].strip()
            if not title:
                abort(400, description="El título no puede estar vacío.")
            tarea.title = title

        if "description" in data:
            tarea.description = data["description"]

        if "status" in data:
            validate_enum(data["status"], VALID_STATUSES, "status")
            tarea.status = TaskStatus(data["status"])

        if "priority" in data:
            validate_enum(data["priority"], VALID_PRIORITIES, "priority")
            tarea.priority = TaskPriority(data["priority"])

        if "user_id" in data:
            user_id = data["user_id"]
            if not isinstance(user_id, int) or user_id <= 0:
                abort(400, description="El user_id debe ser un número entero positivo.")
            _get_user_or_404(user_id)
            tarea.user_id = user_id

    tarea.updated_at = datetime.now(timezone.utc)

    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        abort(500, description="Error al actualizar la tarea en la base de datos.")

    db.session.refresh(tarea)
    return jsonify(tarea.to_dict(include_user=True)), 200


# ---------------------------------------------------------------------------
# Eliminar tarea — solo admin
# ---------------------------------------------------------------------------

@tasks_bp.delete("/tasks/<int:task_id>")
@verificar_token
@solo_admin
def delete_task(task_id: int):
    """DELETE /api/tasks/<id> — Eliminar una tarea permanentemente (solo administrador)."""
    tarea = _get_task_or_404(task_id)
    db.session.delete(tarea)

    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        abort(500, description="Error al eliminar la tarea de la base de datos.")

    return jsonify({"mensaje": f"La tarea con id {task_id} fue eliminada correctamente."}), 200

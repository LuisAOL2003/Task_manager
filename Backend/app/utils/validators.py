from flask import abort

VALID_STATUSES = {"pending", "in_progress", "done"}
VALID_PRIORITIES = {"low", "medium", "high"}


def require_fields(data: dict, fields: list[str]) -> None:
    """Verifica que todos los campos requeridos estén presentes en el cuerpo de la solicitud."""
    missing = [f for f in fields if f not in data or data[f] is None]
    if missing:
        abort(
            400,
            description=f"Los siguientes campos son obligatorios: {', '.join(missing)}.",
        )


def validate_enum(value: str, valid_values: set, field_name: str) -> None:
    """Verifica que el valor sea uno de los valores permitidos para el campo."""
    if value not in valid_values:
        abort(
            422,
            description=(
                f"Valor inválido para el campo '{field_name}': '{value}'. "
                f"Los valores permitidos son: {', '.join(sorted(valid_values))}."
            ),
        )

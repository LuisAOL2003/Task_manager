import { useState, useEffect } from "react";
import { fetchUsers } from "../api/users";
import { extractErrorMessage } from "../api/client";

/**
 * Hook para obtener la lista de usuarios (sin paginación, para selects/filtros).
 */
export function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;
    setLoading(true);
    // Obtener todos los usuarios para los dropdowns (límite alto)
    fetchUsers({ limit: 100, sort: "name", order: "asc" })
      .then(({ data }) => { if (!cancelado) setUsers(data.datos); })
      .catch((err) => { if (!cancelado) setError(extractErrorMessage(err)); })
      .finally(() => { if (!cancelado) setLoading(false); });
    return () => { cancelado = true; };
  }, []);

  return { users, loading, error };
}

import { useState, useEffect } from "react";
import { fetchUsers } from "../api/users";
import { extractErrorMessage } from "../api/client";

/**
 * Tipo de usuario
 */
interface User {
  id: number;
  name: string;
  email: string;
  activo?: boolean;
  rol_id?: number;
  created_at?: string;
}

/**
 * Hook para obtener la lista de usuarios
 * (sin paginación, para selects/filtros).
 */
export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;

    setLoading(true);

    // Obtener todos los usuarios para dropdowns
    fetchUsers({
      limit: 100,
      sort: "name",
      order: "asc",
    })
      .then(({ data }) => {
        if (!cancelado) {
          setUsers(data.datos);
        }
      })
      .catch((err: unknown) => {
        if (!cancelado) {
          setError(extractErrorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelado) {
          setLoading(false);
        }
      });

    return () => {
      cancelado = true;
    };
  }, []);

  return {
    users,
    loading,
    error,
  };
}
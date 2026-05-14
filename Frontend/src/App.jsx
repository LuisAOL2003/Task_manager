import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import TasksPage from "./pages/TasksPage";
import CreateUserPage from "./pages/CreateUserPage";
import UsersListPage from "./pages/UsersListPage";

function AppRoutes() {
  const { usuario } = useAuth();
  const [page, setPage] = useState("tasks"); // "tasks" | "create-user" | "list-users"

  // Si no hay usuario autenticado, mostrar pantalla de login
  if (!usuario) {
    return <LoginPage />;
  }

  if (page === "create-user") {
    return <CreateUserPage onBack={() => setPage("tasks")} />;
  }

  if (page === "list-users") {
    return <UsersListPage onBack={() => setPage("tasks")} />;
  }

  return <TasksPage onNavigate={setPage} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

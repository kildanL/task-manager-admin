import { Authenticated, Refine } from "@refinedev/core";
import routerProvider, { CatchAllNavigate } from "@refinedev/react-router";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { authProvider } from "./providers/auth";
import { dataProvider } from "./providers/data";
import { LoginPage } from "./pages/login";
import { UsersPage } from "./pages/users";
import { TasksPage } from "./pages/tasks";
import { AdminLayout } from "./components/admin-layout";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <Refine
        authProvider={authProvider}
        dataProvider={dataProvider}
        routerProvider={routerProvider}
        resources={[
          { name: "users", list: "/users" },
          { name: "tasks", list: "/tasks" },
        ]}
        options={{ disableTelemetry: true }}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <Authenticated key="admin-layout" fallback={<CatchAllNavigate to="/login" />}>
                <AdminLayout />
              </Authenticated>
            }
          >
            <Route path="/users" element={<UsersPage />} />
            <Route path="/tasks" element={<TasksPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/users" replace />} />
        </Routes>
      </Refine>
    </BrowserRouter>
  );
}

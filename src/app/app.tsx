import { Authenticated, Refine } from "@refinedev/core";
import routerProvider, { CatchAllNavigate } from "@refinedev/react-router";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { LoginPage } from "@/pages/login";
import { UsersPage } from "@/pages/users";
import { UserDetailsPage } from "@/pages/user-details";
import { TasksPage } from "@/pages/tasks";
import { TaskDetailsPage } from "@/pages/task-details";
import { TrashPage } from "@/pages/trash";
import { CategoriesPage } from "@/pages/categories";
import { OverviewPage } from "@/pages/overview";
import { authProvider } from "./providers/auth-provider";
import { dataProvider } from "./providers/data-provider";
import { AdminLayout } from "./layout/admin-layout";
import "./app.css";

export default function App() {
  return (
    <BrowserRouter>
      <Refine
        authProvider={authProvider}
        dataProvider={dataProvider}
        routerProvider={routerProvider}
        resources={[
          { name: "users", list: "/users", show: "/users/:id" },
          { name: "tasks", list: "/tasks", show: "/tasks/:id" },
          { name: "trash", list: "/trash" },
          { name: "categories", list: "/categories" },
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
            <Route path="/overview" element={<OverviewPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/users/:id" element={<UserDetailsPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/tasks/:id" element={<TaskDetailsPage />} />
            <Route path="/trash" element={<TrashPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </Refine>
    </BrowserRouter>
  );
}

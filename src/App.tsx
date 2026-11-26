import { Authenticated, Refine } from "@refinedev/core";
import routerProvider, { CatchAllNavigate } from "@refinedev/react-router";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { authProvider } from "./providers/auth";
import { dataProvider } from "./providers/data";
import { LoginPage } from "./pages/login";
import { UsersPage } from "./pages/users";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <Refine
        authProvider={authProvider}
        dataProvider={dataProvider}
        routerProvider={routerProvider}
        resources={[{ name: "users", list: "/users" }]}
        options={{ disableTelemetry: true }}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/users"
            element={
              <Authenticated key="admin-users" fallback={<CatchAllNavigate to="/login" />}>
                <UsersPage />
              </Authenticated>
            }
          />
          <Route path="*" element={<Navigate to="/users" replace />} />
        </Routes>
      </Refine>
    </BrowserRouter>
  );
}

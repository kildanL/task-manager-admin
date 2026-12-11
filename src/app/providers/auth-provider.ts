import type { AuthProvider } from "@refinedev/core";
import type { AdminUser } from "@/entities/user";
import { ApiError } from "@/shared/api";
import { adminRequest, signIn, signOut } from "@/shared/auth";

export const authProvider: AuthProvider = {
  login: async ({ email, password }) => {
    try {
      await signIn(email, password);
      return { success: true, redirectTo: "/overview" };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof ApiError
            ? error
            : new Error("Сервер недоступен. Проверьте подключение."),
      };
    }
  },
  logout: async () => {
    try {
      await signOut();
      return { success: true, redirectTo: "/login" };
    } catch {
      return {
        success: false,
        error: new Error("Не удалось завершить сессию. Повторите выход."),
      };
    }
  },
  check: async () => {
    try {
      await adminRequest<AdminUser>("/admin/me");
      return { authenticated: true };
    } catch {
      return { authenticated: false, redirectTo: "/login" };
    }
  },
  getIdentity: () => adminRequest<AdminUser>("/admin/me"),
  onError: async (error) => {
    if (error instanceof ApiError && [401, 403].includes(error.statusCode)) {
      return { logout: true, redirectTo: "/login", error };
    }
    return { error };
  },
};

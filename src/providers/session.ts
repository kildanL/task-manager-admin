import { API_URL } from "./constants";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}

export class ApiError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    const messages: Record<number, string> = {
      401: "Неверные данные для входа или сессия истекла.",
      403: "Для входа в панель нужна роль администратора.",
      429: "Слишком много запросов. Попробуйте позже.",
    };
    throw new ApiError(response.status, messages[response.status] ?? "Ошибка запроса к API.");
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

let accessToken: string | undefined;
let refreshRequest: Promise<string> | undefined;

function refresh(): Promise<string> {
  refreshRequest ??= apiRequest<{ accessToken: string }>("/auth/refresh", { method: "POST" })
    .then(({ accessToken: token }) => {
      accessToken = token;
      return token;
    })
    .finally(() => {
      refreshRequest = undefined;
    });
  return refreshRequest;
}

export async function adminRequest<T>(path: string): Promise<T> {
  const token = accessToken ?? (await refresh());
  try {
    return await apiRequest<T>(path, {}, token);
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 401) throw error;
    const nextToken = accessToken && accessToken !== token ? accessToken : await refresh();
    return apiRequest<T>(path, {}, nextToken);
  }
}

export async function signIn(email: string, password: string) {
  const result = await apiRequest<{ accessToken: string }>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  accessToken = result.accessToken;
  try {
    return await apiRequest<AdminUser>("/admin/me", {}, accessToken);
  } catch (error) {
    await signOut().catch(() => undefined);
    throw error;
  }
}

export async function signOut() {
  await refreshRequest?.catch(() => undefined);
  accessToken = undefined;
  await apiRequest<void>("/auth/logout", { method: "POST" });
}

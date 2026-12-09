import { API_URL } from "./config";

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

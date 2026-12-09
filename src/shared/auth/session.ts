import { ApiError, apiRequest } from "@/shared/api";

let accessToken: string | undefined;
let refreshRequest: Promise<string> | undefined;

function refresh(): Promise<string> {
  refreshRequest ??= apiRequest<{ accessToken: string }>("/auth/refresh", {
    method: "POST",
  })
    .then(({ accessToken: token }) => {
      accessToken = token;
      return token;
    })
    .finally(() => {
      refreshRequest = undefined;
    });
  return refreshRequest;
}

export async function adminRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = accessToken ?? (await refresh());
  try {
    return await apiRequest<T>(path, options, token);
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 401) throw error;
    const nextToken =
      accessToken && accessToken !== token ? accessToken : await refresh();
    return apiRequest<T>(path, options, nextToken);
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
    await apiRequest("/admin/me", {}, accessToken);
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

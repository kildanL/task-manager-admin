import type {
  BaseRecord,
  CustomParams,
  DataProvider,
  DeleteOneParams,
  GetListParams,
  GetOneParams,
  UpdateParams,
} from "@refinedev/core";
import { ADMIN_STATS_PATH, API_URL } from "@/shared/api";
import { adminRequest } from "@/shared/auth";

const resources: ReadonlyMap<
  string,
  {
    path: string;
    filters: readonly string[];
    details?: true;
    update?: { method: "PATCH" | "POST"; path?: string; suffix?: string };
    delete?: { path?: string; suffix?: string };
  }
> = new Map([
  ["categories", { path: "/admin/categories", filters: ["search", "owner"] }],
  [
    "trash",
    {
      path: "/admin/tasks/trash",
      filters: ["search"],
      update: { method: "POST", path: "/admin/tasks", suffix: "/restore" },
      delete: { path: "/admin/tasks", suffix: "/permanent" },
    },
  ],
  [
    "users",
    {
      path: "/admin/users",
      filters: ["search", "role"],
      details: true,
      delete: {},
    },
  ],
  [
    "tasks",
    {
      path: "/admin/tasks",
      filters: ["search", "owner", "category", "status", "priority"],
      details: true,
      update: { method: "PATCH" },
      delete: {},
    },
  ],
]);

async function unsupported(): Promise<never> {
  throw new Error("Эта операция не поддерживается.");
}

export const dataProvider: DataProvider = {
  getApiUrl: () => API_URL,
  custom: async <TData extends BaseRecord>({ url, method }: CustomParams) => {
    if (method !== "get" || url !== ADMIN_STATS_PATH) return unsupported();

    return { data: await adminRequest<TData>(url) };
  },
  getOne: async <TData extends BaseRecord>({ resource, id }: GetOneParams) => {
    const config = resources.get(resource);
    if (!config?.details) return unsupported();

    const data = await adminRequest<TData>(
      `${config.path}/${encodeURIComponent(String(id))}`,
    );
    return { data };
  },
  create: unsupported,
  update: async <TData extends BaseRecord, TVariables>({
    resource,
    id,
    variables,
  }: UpdateParams<TVariables>) => {
    const config = resources.get(resource);
    if (!config?.update) return unsupported();

    const { method, path = config.path, suffix = "" } = config.update;
    const data = await adminRequest<TData>(
      `${path}/${encodeURIComponent(String(id))}${suffix}`,
      {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(variables),
      },
    );
    return { data };
  },
  deleteOne: async <TData extends BaseRecord, TVariables>({
    resource,
    id,
  }: DeleteOneParams<TVariables>) => {
    const config = resources.get(resource);
    if (!config?.delete) return unsupported();

    const { path = config.path, suffix = "" } = config.delete;
    const data = await adminRequest<TData>(
      `${path}/${encodeURIComponent(String(id))}${suffix}`,
      {
        method: "DELETE",
      },
    );
    return { data };
  },
  getList: async <TData extends BaseRecord>({
    resource,
    pagination,
    filters,
  }: GetListParams) => {
    const list = resources.get(resource);
    if (!list) throw new Error("Неизвестный ресурс.");

    const query = new URLSearchParams({
      page: String(pagination?.currentPage ?? 1),
      limit: String(pagination?.pageSize ?? 10),
    });
    for (const filter of filters ?? []) {
      if ("field" in filter && list.filters.includes(filter.field)) {
        query.set(filter.field, String(filter.value));
      }
    }

    const result = await adminRequest<{
      data: TData[];
      meta: { total: number };
    }>(`${list.path}?${query}`);
    return { data: result.data, total: result.meta.total };
  },
};

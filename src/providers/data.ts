import type { BaseRecord, DataProvider, GetListParams } from "@refinedev/core";
import { API_URL } from "./constants";
import { adminRequest } from "./session";

const listResources: ReadonlyMap<string, { path: string; filters: readonly string[] }> = new Map([
  ["users", { path: "/admin/users", filters: ["search", "role"] }],
  ["tasks", { path: "/admin/tasks", filters: ["search", "owner", "category", "status", "priority"] }],
]);

async function unsupported(): Promise<never> {
  throw new Error("Эта операция не поддерживается.");
}

export const dataProvider: DataProvider = {
  getApiUrl: () => API_URL,
  getOne: unsupported,
  create: unsupported,
  update: unsupported,
  deleteOne: unsupported,
  getList: async <TData extends BaseRecord>({ resource, pagination, filters }: GetListParams) => {
    const list = listResources.get(resource);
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

    const result = await adminRequest<{ data: TData[]; meta: { total: number } }>(
      `${list.path}?${query}`,
    );
    return { data: result.data, total: result.meta.total };
  },
};

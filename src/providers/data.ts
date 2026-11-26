import type { BaseRecord, DataProvider, GetListParams } from "@refinedev/core";
import { API_URL } from "./constants";
import { adminRequest } from "./session";

async function unsupported(): Promise<never> {
  throw new Error("Админка поддерживает только просмотр списка пользователей.");
}

export const dataProvider: DataProvider = {
  getApiUrl: () => API_URL,
  getOne: unsupported,
  create: unsupported,
  update: unsupported,
  deleteOne: unsupported,
  getList: async <TData extends BaseRecord>({ resource, pagination, filters }: GetListParams) => {
    if (resource !== "users") throw new Error("Неизвестный ресурс.");
    const query = new URLSearchParams({
      page: String(pagination?.currentPage ?? 1),
      limit: String(pagination?.pageSize ?? 10),
    });
    for (const filter of filters ?? []) {
      if ("field" in filter && (filter.field === "search" || filter.field === "role")) {
        query.set(filter.field, String(filter.value));
      }
    }

    const result = await adminRequest<{ data: TData[]; meta: { total: number } }>(
      `/admin/users?${query}`,
    );
    return { data: result.data, total: result.meta.total };
  },
};

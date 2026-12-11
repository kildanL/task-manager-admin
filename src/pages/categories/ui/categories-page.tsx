import { useList, type CrudFilters } from "@refinedev/core";
import { useState, type SubmitEvent } from "react";
import type { AdminUser } from "@/entities/user";
import {
  Button,
  Input,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui";

type AdminCategory = {
  id: string;
  name: string;
  color: string;
  owner: Pick<AdminUser, "name" | "email">;
  taskCount: number;
};

const PAGE_SIZE = 10;

export function CategoriesPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<CrudFilters>([]);
  const { query, result } = useList<AdminCategory>({
    resource: "categories",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
    filters,
  });
  const totalPages = Math.max(1, Math.ceil((result.total ?? 0) / PAGE_SIZE));

  function applyFilters(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextFilters: CrudFilters = [];
    for (const field of ["search", "owner"]) {
      const value = String(form.get(field) ?? "").trim();
      if (value) nextFilters.push({ field, operator: "contains", value });
    }
    setPage(1);
    setFilters(nextFilters);
  }

  return (
    <main className="mx-auto grid w-full min-w-0 max-w-6xl gap-6 px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-semibold">Категории</h1>
      <form
        onSubmit={applyFilters}
        onReset={() => {
          setPage(1);
          setFilters([]);
        }}
        className="flex flex-wrap items-end gap-3"
      >
        <div className="grid min-w-0 gap-2">
          <Label htmlFor="category-search">Название категории</Label>
          <Input
            id="category-search"
            name="search"
            type="search"
            maxLength={250}
          />
        </div>
        <div className="grid min-w-0 gap-2">
          <Label htmlFor="category-owner">Имя или email владельца</Label>
          <Input
            id="category-owner"
            name="owner"
            type="search"
            maxLength={254}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Найти</Button>
          <Button type="reset" variant="outline">
            Сбросить
          </Button>
        </div>
      </form>

      {query.isPending ? (
        <p role="status">Загрузка категорий…</p>
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Не удалось загрузить категории.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            Повторить
          </Button>
        </div>
      ) : result.data.length === 0 ? (
        <p>Категории не найдены.</p>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Цвет</TableHead>
                <TableHead>Владелец</TableHead>
                <TableHead className="text-right">
                  Незавершённые вне корзины
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.data.map(({ id, name, color, owner, taskCount }) => (
                <TableRow key={id}>
                  <TableCell className="max-w-64 whitespace-normal wrap-anywhere">
                    {name}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-3 rounded-sm border"
                        style={{ backgroundColor: color }}
                      />
                      {color}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div>{owner.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {owner.email}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {taskCount}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <nav
        aria-label="Страницы списка"
        className="flex flex-wrap items-center gap-3"
      >
        <Button
          variant="outline"
          disabled={page <= 1 || query.isFetching}
          onClick={() => setPage((current) => current - 1)}
        >
          Назад
        </Button>
        <span className="text-sm">
          Страница {page} из {totalPages}
        </span>
        <Button
          variant="outline"
          disabled={page >= totalPages || query.isFetching}
          onClick={() => setPage((current) => current + 1)}
        >
          Далее
        </Button>
      </nav>
    </main>
  );
}

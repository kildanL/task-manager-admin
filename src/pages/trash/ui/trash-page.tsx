import { useList } from "@refinedev/core";
import { useState, type SubmitEvent } from "react";
import type { AdminTrashedTask } from "@/entities/task";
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

const PAGE_SIZE = 10;
const deletedAtFormat = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "short",
  timeStyle: "short",
});

export function TrashPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { query, result } = useList<AdminTrashedTask>({
    resource: "trash",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
    filters: search
      ? [{ field: "search", operator: "contains", value: search }]
      : [],
  });
  const totalPages = Math.max(1, Math.ceil((result.total ?? 0) / PAGE_SIZE));

  function applySearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPage(1);
    setSearch(String(form.get("search") ?? "").trim());
  }

  return (
    <main className="mx-auto grid w-full min-w-0 max-w-6xl gap-6 px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-semibold">Корзина</h1>
      <form
        onSubmit={applySearch}
        onReset={() => {
          setPage(1);
          setSearch("");
        }}
        className="flex flex-wrap items-end gap-2"
      >
        <div className="grid min-w-0 gap-2">
          <Label htmlFor="trash-search">Название задачи</Label>
          <Input
            id="trash-search"
            name="search"
            type="search"
            maxLength={250}
          />
        </div>
        <Button type="submit">Найти</Button>
        <Button type="reset" variant="outline">
          Сбросить
        </Button>
      </form>

      {query.isPending ? (
        <p role="status">Загрузка корзины…</p>
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Не удалось загрузить корзину.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            Повторить
          </Button>
        </div>
      ) : result.data.length === 0 ? (
        <p>
          {search ? "По этому запросу задачи не найдены." : "Корзина пуста."}
        </p>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Владелец</TableHead>
                <TableHead>Дата удаления</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.data.map(({ id, title, owner, deletedAt }) => (
                <TableRow key={id}>
                  <TableCell className="max-w-64 whitespace-normal wrap-anywhere">
                    {title}
                  </TableCell>
                  <TableCell>
                    <div>{owner.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {owner.email}
                    </div>
                  </TableCell>
                  <TableCell>
                    <time dateTime={deletedAt}>
                      {deletedAtFormat.format(new Date(deletedAt))}
                    </time>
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

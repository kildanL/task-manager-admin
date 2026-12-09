import { useList, type CrudFilters } from "@refinedev/core";
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const statuses = { TODO: "К выполнению", IN_PROGRESS: "В работе", DONE: "Выполнена" };
const priorities = { LOW: "Низкий", MEDIUM: "Средний", HIGH: "Высокий" };
const textFields = [
  { name: "search", label: "Название", maxLength: 250 },
  { name: "owner", label: "Имя или email владельца", maxLength: 254 },
  { name: "category", label: "Категория", maxLength: 120 },
];
const selectFields = [
  { name: "status", label: "Статус", options: statuses },
  { name: "priority", label: "Приоритет", options: priorities },
];

type AdminTask = {
  id: string;
  title: string;
  owner: { name: string; email: string };
  category: { name: string } | null;
  status: keyof typeof statuses;
  priority: keyof typeof priorities;
  dueDate: string | null;
};

const PAGE_SIZE = 10;
const dateFormat = new Intl.DateTimeFormat("ru-RU", { timeZone: "UTC" });

export function TasksPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<CrudFilters>([]);
  const { query, result } = useList<AdminTask>({
    resource: "tasks",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
    filters,
  });
  const totalPages = Math.max(1, Math.ceil((result.total ?? 0) / PAGE_SIZE));

  function applyFilters(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextFilters: CrudFilters = [];

    for (const { name } of textFields) {
      const value = String(formData.get(name) ?? "").trim();
      if (value) nextFilters.push({ field: name, operator: "contains", value });
    }
    for (const { name } of selectFields) {
      const value = formData.get(name);
      if (value) nextFilters.push({ field: name, operator: "eq", value });
    }

    setPage(1);
    setFilters(nextFilters);
  }

  return (
    <main className="mx-auto grid w-full min-w-0 max-w-6xl gap-6 px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-semibold">Задачи</h1>
      <form
        onSubmit={applyFilters}
        onReset={() => {
          setPage(1);
          setFilters([]);
        }}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {textFields.map(({ name, label, maxLength }) => (
          <div key={name} className="grid min-w-0 gap-2">
            <Label htmlFor={name}>{label}</Label>
            <Input id={name} name={name} type="search" maxLength={maxLength} />
          </div>
        ))}
        {selectFields.map(({ name, label, options }) => (
          <div key={name} className="grid gap-2">
            <Label htmlFor={name}>{label}</Label>
            <select id={name} name={name} className="h-9 rounded-md border bg-background px-3 text-sm">
              <option value="">Любой</option>
              {Object.entries(options).map(([value, title]) => (
                <option key={value} value={value}>{title}</option>
              ))}
            </select>
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-2">
          <Button type="submit">Применить</Button>
          <Button type="reset" variant="outline">Сбросить</Button>
        </div>
      </form>

      {query.isPending ? (
        <p role="status">Загрузка задач…</p>
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Не удалось загрузить задачи.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>Повторить</Button>
        </div>
      ) : result.data.length === 0 ? (
        <p>Задачи не найдены.</p>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Владелец</TableHead>
                <TableHead>Категория</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Приоритет</TableHead>
                <TableHead>Дедлайн</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.data.map(({ id, title, owner, category, status, priority, dueDate }) => (
                <TableRow key={id}>
                  <TableCell className="max-w-64 whitespace-normal wrap-anywhere">{title}</TableCell>
                  <TableCell>
                    <div>{owner.name}</div>
                    <div className="text-xs text-muted-foreground">{owner.email}</div>
                  </TableCell>
                  <TableCell>{category?.name ?? "Без категории"}</TableCell>
                  <TableCell>{statuses[status]}</TableCell>
                  <TableCell>{priorities[priority]}</TableCell>
                  <TableCell>{dueDate ? dateFormat.format(new Date(dueDate)) : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <nav aria-label="Страницы списка" className="flex flex-wrap items-center gap-3">
        <Button variant="outline" disabled={page <= 1 || query.isFetching} onClick={() => setPage((current) => current - 1)}>
          Назад
        </Button>
        <span className="text-sm">Страница {page} из {totalPages}</span>
        <Button variant="outline" disabled={page >= totalPages || query.isFetching} onClick={() => setPage((current) => current + 1)}>
          Далее
        </Button>
      </nav>
    </main>
  );
}

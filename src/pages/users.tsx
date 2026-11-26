import { useList, useLogout, type CrudFilters } from "@refinedev/core";
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AdminUser } from "../providers/session";

const PAGE_SIZE = 10;
const dateFormat = new Intl.DateTimeFormat("ru-RU");

export function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const logout = useLogout();
  const filters: CrudFilters = [];
  if (search) filters.push({ field: "search", operator: "contains", value: search });
  if (role) filters.push({ field: "role", operator: "eq", value: role });
  const { query, result } = useList<AdminUser>({
    resource: "users",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
    filters,
  });
  const totalPages = Math.max(1, Math.ceil((result.total ?? 0) / PAGE_SIZE));

  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(String(new FormData(event.currentTarget).get("search")).trim());
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Пользователи</h1>
        <Button variant="outline" onClick={() => logout.mutate()} disabled={logout.isPending}>Выйти</Button>
      </header>
      {(logout.data?.error ?? logout.error) && (
        <p role="alert" className="text-sm text-destructive">Не удалось завершить сессию. Повторите выход.</p>
      )}
      <div className="flex flex-wrap items-end gap-4">
        <form onSubmit={handleSearch} className="flex items-end gap-2">
          <div className="grid gap-2">
            <Label htmlFor="search">Имя или email</Label>
            <Input id="search" name="search" type="search" maxLength={254} />
          </div>
          <Button type="submit">Найти</Button>
        </form>
        <div className="grid gap-2">
          <Label htmlFor="role">Роль</Label>
          <select id="role" value={role} className="h-9 rounded-md border bg-background px-3 text-sm"
            onChange={(event) => { setPage(1); setRole(event.target.value); }}>
            <option value="">Все роли</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
      </div>
      {query.isPending ? (
        <p role="status">Загрузка пользователей…</p>
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Не удалось загрузить пользователей.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>Повторить</Button>
        </div>
      ) : result.data.length === 0 ? (
        <p>Пользователи не найдены.</p>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Имя</TableHead><TableHead>Email</TableHead>
                <TableHead>Роль</TableHead><TableHead>Дата регистрации</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.data.map(({ id, name, email, role, createdAt }) => (
                <TableRow key={id}>
                  <TableCell>{name}</TableCell><TableCell>{email}</TableCell>
                  <TableCell>{role}</TableCell><TableCell>{dateFormat.format(new Date(createdAt))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <nav aria-label="Страницы списка" className="flex flex-wrap items-center gap-3">
        <Button variant="outline" disabled={page <= 1 || query.isFetching} onClick={() => setPage(page - 1)}>Назад</Button>
        <span className="text-sm">Страница {page} из {totalPages}</span>
        <Button variant="outline" disabled={page >= totalPages || query.isFetching} onClick={() => setPage(page + 1)}>Далее</Button>
      </nav>
    </main>
  );
}

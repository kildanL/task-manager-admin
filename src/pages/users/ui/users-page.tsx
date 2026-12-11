import {
  useDelete,
  useGetIdentity,
  useList,
  type CrudFilters,
} from "@refinedev/core";
import { useState, type SubmitEvent } from "react";
import { Trash2 } from "lucide-react";
import { Link } from "react-router";
import { formatRegistrationDate, type AdminUser } from "@/entities/user";
import {
  Button,
  ConfirmDialog,
  Input,
  Label,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui";

const PAGE_SIZE = 10;

export function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [selected, setSelected] = useState<Pick<AdminUser, "id" | "email">>();
  const { data: currentUser } = useGetIdentity<AdminUser>();
  const { mutate: removeUser, mutation: deletion } = useDelete();
  const filters: CrudFilters = [];
  if (search)
    filters.push({ field: "search", operator: "contains", value: search });
  if (role) filters.push({ field: "role", operator: "eq", value: role });
  const { query, result } = useList<AdminUser>({
    resource: "users",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
    filters,
  });
  const totalPages = Math.max(1, Math.ceil((result.total ?? 0) / PAGE_SIZE));

  function confirmDeletion() {
    if (!selected || !currentUser || selected.id === currentUser.id) return;
    const isLastRow = result.data.length === 1;
    removeUser(
      { resource: "users", id: selected.id },
      {
        onSuccess: () => {
          setSelected(undefined);
          if (isLastRow) setPage((current) => Math.max(1, current - 1));
        },
      },
    );
  }

  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(String(new FormData(event.currentTarget).get("search")).trim());
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-semibold">Пользователи</h1>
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
          <Select
            id="role"
            value={role}
            onChange={(event) => {
              setPage(1);
              setRole(event.target.value);
            }}
          >
            <option value="">Все роли</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </Select>
        </div>
      </div>
      {query.isPending ? (
        <p role="status">Загрузка пользователей…</p>
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Не удалось загрузить пользователей.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            Повторить
          </Button>
        </div>
      ) : result.data.length === 0 ? (
        <p>Пользователи не найдены.</p>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Имя</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Роль</TableHead>
                <TableHead>Дата регистрации</TableHead>
                <TableHead className="text-right">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.data.map(({ id, name, email, role, createdAt }) => (
                <TableRow key={id}>
                  <TableCell className="max-w-64 whitespace-normal wrap-anywhere">
                    <Link
                      to={`/users/${id}`}
                      className="font-medium underline decoration-muted-foreground underline-offset-4 hover:decoration-current"
                    >
                      {name}
                    </Link>
                  </TableCell>
                  <TableCell>{email}</TableCell>
                  <TableCell>{role}</TableCell>
                  <TableCell>{formatRegistrationDate(createdAt)}</TableCell>
                  <TableCell className="text-right">
                    {id === currentUser?.id ? (
                      <span className="text-sm text-muted-foreground">
                        Ваш аккаунт
                      </span>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        disabled={!currentUser}
                        aria-label={`Удалить пользователя ${email}`}
                        onClick={() => {
                          deletion.reset();
                          setSelected({ id, email });
                        }}
                      >
                        <Trash2 aria-hidden="true" />
                        Удалить
                      </Button>
                    )}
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
          onClick={() => setPage(page - 1)}
        >
          Назад
        </Button>
        <span className="text-sm">
          Страница {page} из {totalPages}
        </span>
        <Button
          variant="outline"
          disabled={page >= totalPages || query.isFetching}
          onClick={() => setPage(page + 1)}
        >
          Далее
        </Button>
      </nav>
      {selected && (
        <ConfirmDialog
          title="Удалить пользователя?"
          description={
            <>
              Аккаунт <strong>{selected.email}</strong>, его задачи, категории и
              сессии будут удалены навсегда.
            </>
          }
          confirmLabel="Удалить"
          pending={deletion.isPending}
          error={
            deletion.error?.statusCode === 409
              ? "Нельзя удалить свой аккаунт."
              : deletion.isError
                ? "Не удалось удалить пользователя."
                : undefined
          }
          onCancel={() => setSelected(undefined)}
          onConfirm={confirmDeletion}
        />
      )}
    </main>
  );
}

import { useDelete, useInvalidate, useList, useUpdate } from "@refinedev/core";
import { RotateCcw, Trash2 } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import type { AdminTaskDetails, AdminTrashedTask } from "@/entities/task";
import {
  Button,
  ConfirmDialog,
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
  const [notice, setNotice] = useState<string>();
  const [selected, setSelected] =
    useState<Pick<AdminTrashedTask, "id" | "title">>();
  const { mutate: restore, mutation: restoration } =
    useUpdate<AdminTaskDetails>();
  const { mutate: remove, mutation: deletion } = useDelete();
  const invalidate = useInvalidate();
  const { query, result } = useList<AdminTrashedTask>({
    resource: "trash",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
    filters: search
      ? [{ field: "search", operator: "contains", value: search }]
      : [],
  });
  const totalPages = Math.max(1, Math.ceil((result.total ?? 0) / PAGE_SIZE));
  const actionPending = restoration.isPending || deletion.isPending;

  function applySearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPage(1);
    setSearch(String(form.get("search") ?? "").trim());
  }

  function adjustPageAfterRemoval() {
    if (result.data.length === 1) {
      setPage((current) =>
        current === page ? Math.max(1, current - 1) : current,
      );
    }
  }

  function restoreTask(id: string, title: string) {
    setNotice(undefined);
    restore(
      { resource: "trash", id, values: {} },
      {
        onSuccess: () => {
          setNotice(`Задача «${title}» восстановлена.`);
          adjustPageAfterRemoval();
          void invalidate({
            resource: "tasks",
            id,
            invalidates: ["list", "detail"],
          });
        },
      },
    );
  }

  function confirmDeletion() {
    if (!selected || actionPending) return;

    remove(
      { resource: "trash", id: selected.id },
      {
        onSuccess: () => {
          setNotice(`Задача «${selected.title}» удалена навсегда.`);
          setSelected(undefined);
          adjustPageAfterRemoval();
        },
      },
    );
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

      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
      {restoration.isError && (
        <p role="alert" className="text-sm text-destructive">
          {restoration.error.statusCode === 404
            ? "Задачи уже нет в корзине."
            : "Не удалось восстановить задачу."}
        </p>
      )}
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
                <TableHead className="text-right">Действия</TableHead>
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
                  <TableCell className="text-right">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={actionPending}
                        aria-label={`Восстановить задачу ${title}`}
                        onClick={() => restoreTask(id, title)}
                      >
                        <RotateCcw aria-hidden="true" />
                        {restoration.isPending &&
                        restoration.variables?.id === id
                          ? "Восстановление…"
                          : "Восстановить"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        disabled={actionPending}
                        aria-label={`Удалить навсегда задачу ${title}`}
                        onClick={() => {
                          restoration.reset();
                          deletion.reset();
                          setNotice(undefined);
                          setSelected({ id, title });
                        }}
                      >
                        <Trash2 aria-hidden="true" />
                        Удалить навсегда
                      </Button>
                    </div>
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
      {selected && (
        <ConfirmDialog
          title="Удалить задачу навсегда?"
          description={
            <>
              Задача <strong>«{selected.title}»</strong> будет удалена.
              Восстановить её после этого нельзя.
            </>
          }
          confirmLabel="Удалить навсегда"
          pending={deletion.isPending}
          error={
            deletion.error?.statusCode === 404
              ? "Задачи уже нет в корзине."
              : deletion.isError
                ? "Не удалось удалить задачу."
                : undefined
          }
          onCancel={() => setSelected(undefined)}
          onConfirm={confirmDeletion}
        />
      )}
    </main>
  );
}

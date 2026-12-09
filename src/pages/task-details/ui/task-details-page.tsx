import { useOne } from "@refinedev/core";
import { Link, useParams } from "react-router";
import { formatDueDate, priorities, statuses, type AdminTaskDetails } from "@/entities/task";
import { Button, Card, CardContent } from "@/shared/ui";

export function TaskDetailsPage() {
  const { id } = useParams<"id">();
  const { query, result: task } = useOne<AdminTaskDetails>({
    resource: "tasks",
    id,
    queryOptions: { enabled: Boolean(id), retry: false },
  });
  const unavailable = query.error?.statusCode === 404 || query.error?.statusCode === 400 || !id;

  return (
    <main className="mx-auto grid w-full min-w-0 max-w-6xl gap-6 px-4 py-8 sm:px-8">
      <Button asChild variant="outline" className="justify-self-start">
        <Link to="/tasks">К списку задач</Link>
      </Button>
      {unavailable ? (
        <h1 className="text-2xl font-semibold">Задача не найдена</h1>
      ) : query.isPending ? (
        <p role="status">Загрузка задачи…</p>
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Не удалось загрузить задачу.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>Повторить</Button>
        </div>
      ) : task && (
        <>
          <h1 className="text-2xl font-semibold wrap-anywhere">{task.title}</h1>
          <Card>
            <CardContent className="grid gap-6">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-muted-foreground">Владелец</dt>
                  <dd className="wrap-anywhere">{task.owner.name}</dd>
                  <dd className="text-sm wrap-anywhere text-muted-foreground">{task.owner.email}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Категория</dt>
                  <dd className="wrap-anywhere">{task.category?.name ?? "Без категории"}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Статус</dt>
                  <dd>{statuses[task.status]}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Приоритет</dt>
                  <dd>{priorities[task.priority]}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Дедлайн</dt>
                  <dd>{formatDueDate(task.dueDate)}</dd>
                </div>
              </dl>
              <section className="grid gap-2 border-t pt-4">
                <h2 className="font-medium">Описание</h2>
                <p className="whitespace-pre-wrap wrap-anywhere">{task.description || "Описание отсутствует."}</p>
              </section>
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}

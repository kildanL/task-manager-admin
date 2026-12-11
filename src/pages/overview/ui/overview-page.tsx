import { useCustom } from "@refinedev/core";
import { Folder, Trash2, UsersRound } from "lucide-react";
import { Link } from "react-router";
import { statuses } from "@/entities/task";
import { ADMIN_STATS_PATH } from "@/shared/api";
import { Button, Card, CardContent, CardHeader } from "@/shared/ui";

type AdminStats = {
  users: number;
  categories: number;
  tasks: { total: number; todo: number; inProgress: number; done: number };
  trash: number;
};

const summary = [
  { field: "users", label: "Пользователи", to: "/users", icon: UsersRound },
  { field: "categories", label: "Категории", to: "/categories", icon: Folder },
  { field: "trash", label: "Задачи в корзине", to: "/trash", icon: Trash2 },
] as const;

const taskBreakdown = [
  { field: "total", label: "Всего" },
  { field: "todo", label: statuses.TODO },
  { field: "inProgress", label: statuses.IN_PROGRESS },
  { field: "done", label: "Выполнено" },
] as const;

const numberFormat = new Intl.NumberFormat("ru-RU");

export function OverviewPage() {
  const { query } = useCustom<AdminStats>({
    url: ADMIN_STATS_PATH,
    method: "get",
  });
  const stats = query.data?.data;

  return (
    <main className="mx-auto grid w-full min-w-0 max-w-6xl gap-6 px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-semibold">Обзор</h1>
      {query.isPending ? (
        <p role="status">Загрузка статистики…</p>
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Не удалось загрузить статистику.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            Повторить
          </Button>
        </div>
      ) : (
        stats && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {summary.map(({ field, label, to, icon: Icon }) => (
                <Link
                  key={field}
                  to={to}
                  className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Card className="h-full gap-3 hover:border-ring">
                    <CardContent>
                      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                        <span>{label}</span>
                        <Icon aria-hidden="true" className="size-4 shrink-0" />
                      </div>
                      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
                        {numberFormat.format(stats[field])}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-semibold">Задачи вне корзины</h2>
                <Button asChild size="sm" variant="outline">
                  <Link to="/tasks">К задачам</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {taskBreakdown.map(({ field, label }) => (
                    <div key={field}>
                      <dt className="text-sm text-muted-foreground">{label}</dt>
                      <dd className="text-2xl font-semibold tabular-nums">
                        {numberFormat.format(stats.tasks[field])}
                      </dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          </>
        )
      )}
    </main>
  );
}

import { useOne } from "@refinedev/core";
import { Link, useParams } from "react-router";
import { formatRegistrationDate, type AdminUser } from "@/entities/user";
import { Button, Card, CardContent } from "@/shared/ui";

type AdminUserDetails = AdminUser & {
  categoryCount: number;
  activeTaskCount: number;
  trashedTaskCount: number;
};

const counters = [
  { field: "categoryCount", label: "Категории" },
  { field: "activeTaskCount", label: "Задачи вне корзины" },
  { field: "trashedTaskCount", label: "Задачи в корзине" },
] as const;

export function UserDetailsPage() {
  const { id } = useParams<"id">();
  const { query, result: user } = useOne<AdminUserDetails>({
    resource: "users",
    id,
    queryOptions: { enabled: Boolean(id), retry: false },
  });
  const unavailable =
    !id || query.error?.statusCode === 404 || query.error?.statusCode === 400;

  return (
    <main className="mx-auto grid w-full min-w-0 max-w-6xl gap-6 px-4 py-8 sm:px-8">
      <Button asChild variant="outline" className="justify-self-start">
        <Link to="/users">К списку пользователей</Link>
      </Button>
      {unavailable ? (
        <h1 className="text-2xl font-semibold">Пользователь не найден</h1>
      ) : query.isPending ? (
        <p role="status">Загрузка профиля…</p>
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Не удалось загрузить профиль.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            Повторить
          </Button>
        </div>
      ) : (
        user && (
          <>
            <h1 className="text-2xl font-semibold wrap-anywhere">
              {user.name}
            </h1>
            <Card>
              <CardContent>
                <dl className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-sm text-muted-foreground">Email</dt>
                    <dd className="wrap-anywhere">{user.email}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Роль</dt>
                    <dd>{user.role}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">
                      Дата регистрации
                    </dt>
                    <dd>
                      <time dateTime={user.createdAt}>
                        {formatRegistrationDate(user.createdAt)}
                      </time>
                    </dd>
                  </div>
                </dl>
                <dl className="mt-5 grid gap-4 border-t pt-5 sm:grid-cols-3">
                  {counters.map(({ field, label }) => (
                    <div key={field}>
                      <dt className="text-sm text-muted-foreground">{label}</dt>
                      <dd className="text-xl font-semibold tabular-nums">
                        {user[field]}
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

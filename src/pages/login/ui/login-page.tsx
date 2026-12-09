import { useLogin } from "@refinedev/core";
import type { SubmitEvent } from "react";
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from "@/shared/ui";

export function LoginPage() {
  const login = useLogin<{ email: string; password: string }>();
  const error = login.data?.error ?? login.error;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    login.mutate({ email: String(form.get("email")).trim(), password: String(form.get("password")) });
  }

  return (
    <main className="grid min-h-svh place-items-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader><CardTitle>Вход в админку Task Manager</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="username" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Пароль</Label>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
            <Button type="submit" disabled={login.isPending}>{login.isPending ? "Вход…" : "Войти"}</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

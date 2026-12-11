import { useLogout } from "@refinedev/core";
import {
  ChevronDown,
  Folder,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Trash2,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Link, matchPath, NavLink, Outlet, useLocation } from "react-router";
import { Button } from "@/shared/ui";
import { cn } from "@/shared/lib";

type MenuLink = {
  label: string;
  to: string;
  icon: LucideIcon;
};

type MenuItem =
  | MenuLink
  | {
      label: string;
      children: MenuLink[];
    };

const menuItems: MenuItem[] = [
  { label: "Обзор", to: "/overview", icon: LayoutDashboard },
  { label: "Пользователи", to: "/users", icon: UsersRound },
  { label: "Задачи", to: "/tasks", icon: ListTodo },
  { label: "Категории", to: "/categories", icon: Folder },
  { label: "Корзина", to: "/trash", icon: Trash2 },
];

const navigationItem =
  "flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-teal-300";

function SidebarLink({ label, to, icon: Icon }: MenuLink) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(navigationItem, isActive && "bg-slate-800 text-white")
      }
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {label}
    </NavLink>
  );
}

export function AdminLayout() {
  const { pathname } = useLocation();
  const logout = useLogout();
  const logoutError = logout.data?.error ?? logout.error;

  return (
    <div className="grid min-h-svh md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="border-b border-slate-800 bg-slate-950 text-white md:sticky md:top-0 md:h-svh md:border-r md:border-b-0">
        <div className="flex h-full flex-col gap-4 px-4 py-4 md:gap-6 md:overflow-y-auto md:py-6">
          <div className="flex flex-wrap items-center justify-between gap-3 md:contents">
            <Link
              to="/overview"
              className="flex items-center gap-3 rounded-md font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-teal-300 md:px-3"
            >
              <span
                aria-hidden="true"
                className="grid size-8 place-items-center rounded-md bg-teal-300 text-sm font-bold text-slate-950"
              >
                TM
              </span>
              Task Manager
            </Link>
            <div className="md:order-last md:mt-auto">
              <Button
                type="button"
                variant="ghost"
                className="justify-start text-slate-300 hover:bg-slate-800 hover:text-white md:w-full"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
              >
                <LogOut aria-hidden="true" />
                {logout.isPending ? "Выход…" : "Выйти"}
              </Button>
              {logoutError && (
                <p role="alert" className="px-3 pt-2 text-sm text-rose-300">
                  Не удалось завершить сессию. Повторите выход.
                </p>
              )}
            </div>
          </div>

          <nav aria-label="Разделы админки">
            <ul className="grid gap-1">
              {menuItems.map((item) => (
                <li key={"children" in item ? item.label : item.to}>
                  {"children" in item ? (
                    <details
                      key={pathname}
                      name="admin-menu"
                      className="group"
                      open={item.children.some(({ to }) =>
                        matchPath({ path: to, end: false }, pathname),
                      )}
                    >
                      <summary
                        className={cn(
                          navigationItem,
                          "cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden",
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          aria-hidden="true"
                          className="size-4 shrink-0 group-open:rotate-180"
                        />
                      </summary>
                      <ul className="mt-1 ml-3 grid gap-1 border-l border-slate-800 pl-2">
                        {item.children.map((link) => (
                          <li key={link.to}>
                            <SidebarLink {...link} />
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    <SidebarLink {...item} />
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}

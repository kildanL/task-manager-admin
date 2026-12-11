export const statuses = { TODO: "К выполнению", IN_PROGRESS: "В работе", DONE: "Выполнена" };
export const priorities = { LOW: "Низкий", MEDIUM: "Средний", HIGH: "Высокий" };

export type AdminTask = {
  id: string;
  title: string;
  owner: { name: string; email: string };
  category: { name: string } | null;
  status: keyof typeof statuses;
  priority: keyof typeof priorities;
  dueDate: string | null;
};

export type AdminTaskDetails = AdminTask & { description: string | null };
export type AdminTrashedTask = Pick<AdminTask, "id" | "title" | "owner"> & { deletedAt: string };

const dateFormat = new Intl.DateTimeFormat("ru-RU", { timeZone: "UTC" });

export function formatDueDate(dueDate: string | null): string {
  return dueDate ? dateFormat.format(new Date(dueDate)) : "—";
}

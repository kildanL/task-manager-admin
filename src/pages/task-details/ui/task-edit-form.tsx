import { useUpdate, type HttpError } from "@refinedev/core";
import { useState, type SubmitEvent } from "react";
import { priorities, statuses, type AdminTaskDetails } from "@/entities/task";
import { Button, Input, Label, Select } from "@/shared/ui";

type EditableFields = Pick<
  AdminTaskDetails,
  "title" | "description" | "status" | "priority" | "dueDate"
>;

const choices = [
  { field: "status", label: "Статус", options: statuses },
  { field: "priority", label: "Приоритет", options: priorities },
] as const;

type TaskEditFormProps = {
  task: AdminTaskDetails;
  onCancel: () => void;
  onSaved: () => void;
};

export function TaskEditForm({ task, onCancel, onSaved }: TaskEditFormProps) {
  const [initial] = useState(task);
  const [titleError, setTitleError] = useState(false);
  const { mutate, mutation } = useUpdate<
    AdminTaskDetails,
    HttpError,
    Partial<EditableFields>
  >();
  const error = mutation.error;

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title")).trim();
    if (!title) {
      setTitleError(true);
      return;
    }

    const text = String(form.get("description"));
    const description = text.trim() ? text : null;
    const status = form.get("status") as EditableFields["status"];
    const priority = form.get("priority") as EditableFields["priority"];
    const dueDate = String(form.get("dueDate")) || null;
    const values = {
      title: title === initial.title ? undefined : title,
      description:
        description === initial.description ? undefined : description,
      status: status === initial.status ? undefined : status,
      priority: priority === initial.priority ? undefined : priority,
      dueDate: dueDate === initial.dueDate ? undefined : dueDate,
    };

    if (Object.values(values).every((value) => value === undefined)) {
      onCancel();
      return;
    }

    mutate(
      { resource: "tasks", id: initial.id, values },
      { onSuccess: onSaved },
    );
  }

  return (
    <form onSubmit={save} aria-label="Редактирование задачи">
      <fieldset
        disabled={mutation.isPending}
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="task-title">Название</Label>
          <Input
            id="task-title"
            name="title"
            required
            maxLength={250}
            defaultValue={initial.title}
            aria-invalid={titleError}
            aria-describedby={titleError ? "task-title-error" : undefined}
            onChange={() => setTitleError(false)}
          />
          {titleError && (
            <p
              id="task-title-error"
              role="alert"
              className="text-sm text-destructive"
            >
              Введите название задачи.
            </p>
          )}
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="task-description">Описание</Label>
          <textarea
            id="task-description"
            name="description"
            rows={5}
            maxLength={1000}
            defaultValue={initial.description ?? ""}
            className="min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </div>
        {choices.map(({ field, label, options }) => (
          <div key={field} className="grid gap-2">
            <Label htmlFor={`task-${field}`}>{label}</Label>
            <Select
              id={`task-${field}`}
              name={field}
              defaultValue={initial[field]}
            >
              {Object.entries(options).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </Select>
          </div>
        ))}
        <div className="grid gap-2">
          <Label htmlFor="task-due-date">Дедлайн</Label>
          <Input
            id="task-due-date"
            name="dueDate"
            type="date"
            defaultValue={initial.dueDate ?? ""}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            {error.statusCode === 404
              ? "Задача больше недоступна."
              : "Не удалось сохранить изменения."}
          </p>
        )}
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit">
            {mutation.isPending ? "Сохранение…" : "Сохранить"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Отмена
          </Button>
        </div>
      </fieldset>
    </form>
  );
}

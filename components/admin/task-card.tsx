"use client";

import { format } from "date-fns";
import { el } from "date-fns/locale";
import { Trash2 } from "lucide-react";
import {
  assignCleaningTask,
  deleteCleaningTask,
  updateCleaningStatus,
} from "@/app/actions/cleaning-tasks";
import type { Assignee } from "@/lib/queries/admin-tasks";
import type { CleaningTaskWithRefs } from "@/lib/queries/admin-tasks";
import { AD, adminCleaningTaskStatusLabel } from "@/lib/admin/strings";

const STATUSES = ["scheduled", "in_progress", "done", "skipped"] as const;

export function TaskCard({
  task,
  assignees,
}: {
  task: CleaningTaskWithRefs;
  assignees: Assignee[];
}) {
  const propertyName =
    task.property?.name?.en ?? task.property?.name?.el ?? AD.common.dash;
  return (
    <article className="space-y-3 rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-4">
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[var(--color-admin-foreground)]">
            {propertyName}
          </p>
          <p className="text-xs text-[var(--color-admin-muted-foreground)]">
            {format(new Date(task.scheduled_date), "EEE d MMM yyyy", {
              locale: el,
            })}
          </p>
        </div>
        <form
          action={deleteCleaningTask}
          onSubmit={(e) => {
            if (!confirm(AD.taskCard.deleteConfirm)) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={task.id} />
          <button
            type="submit"
            aria-label={AD.taskCard.deleteTask}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-danger)]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </form>
      </header>

      {task.notes ? (
        <p className="line-clamp-3 rounded-md bg-[var(--color-admin-muted)] px-2 py-1.5 text-xs text-[var(--color-admin-muted-foreground)]">
          {task.notes}
        </p>
      ) : null}

      <div className="grid gap-2">
        <form action={assignCleaningTask}>
          <input type="hidden" name="id" value={task.id} />
          <select
            name="assigned_to"
            defaultValue={task.assigned_to ?? ""}
            onChange={(e) => e.currentTarget.form?.requestSubmit()}
            className="h-8 w-full rounded-md border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-2 text-xs text-[var(--color-admin-foreground)]"
          >
            <option value="">{AD.newTaskDialog.unassigned}</option>
            {assignees.map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name}
              </option>
            ))}
          </select>
        </form>

        <form action={updateCleaningStatus}>
          <input type="hidden" name="id" value={task.id} />
          <select
            name="status"
            defaultValue={task.status}
            onChange={(e) => e.currentTarget.form?.requestSubmit()}
            className="h-8 w-full rounded-md border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-2 text-xs text-[var(--color-admin-foreground)]"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {adminCleaningTaskStatusLabel(s)}
              </option>
            ))}
          </select>
        </form>
      </div>
    </article>
  );
}

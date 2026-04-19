import type { Metadata } from "next";

import { requireRole } from "@/lib/auth";
import {
  groupByStatus,
  listAssignees,
  listCleaningTasks,
  listTaskProperties,
} from "@/lib/queries/admin-tasks";
import { PageHeader } from "@/components/admin/page-header";
import { NewTaskDialog } from "@/components/admin/new-task-dialog";
import { TaskCard } from "@/components/admin/task-card";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.tasks };
export const dynamic = "force-dynamic";

const COLUMN_TITLES: Record<string, string> = {
  scheduled: AD.tasks.columnScheduled,
  in_progress: AD.tasks.columnInProgress,
  done: AD.tasks.columnDone,
  skipped: AD.tasks.columnSkipped,
};

export default async function TasksPage() {
  await requireRole("staff");
  const [tasks, assignees, properties] = await Promise.all([
    listCleaningTasks(),
    listAssignees(),
    listTaskProperties(),
  ]);
  const groups = groupByStatus(tasks);

  return (
    <div>
      <PageHeader
        kicker={AD.kickers.operations}
        title={AD.tasks.title}
        description={AD.tasks.description}
        actions={
          properties.length === 0 ? null : (
            <NewTaskDialog
              properties={properties}
              assignees={assignees}
            />
          )
        }
      />

      {properties.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-6 py-16 text-center text-sm text-[var(--color-admin-muted-foreground)]">
          {AD.tasks.needPropertyFirst}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {(Object.keys(COLUMN_TITLES) as Array<keyof typeof COLUMN_TITLES>).map(
            (key) => (
              <section
                key={key}
                className="flex flex-col gap-3 rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-bg)] p-3"
              >
                <header className="flex items-center justify-between px-1 text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
                  <span>{COLUMN_TITLES[key]}</span>
                  <span className="rounded-full bg-[var(--color-admin-muted)] px-2 py-0.5 text-[10px] text-[var(--color-admin-foreground)]">
                    {groups[key as keyof typeof groups].length}
                  </span>
                </header>
                <div className="space-y-3">
                  {groups[key as keyof typeof groups].length === 0 ? (
                    <p className="rounded-lg border border-dashed border-[var(--color-admin-border)] px-3 py-6 text-center text-xs text-[var(--color-admin-muted-foreground)]">
                      {AD.tasks.emptyColumn}
                    </p>
                  ) : (
                    groups[key as keyof typeof groups].map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        assignees={assignees}
                      />
                    ))
                  )}
                </div>
              </section>
            ),
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useTransition } from "react";
import { deleteTask, toggleTask } from "@/app/actions";
import type { Task } from "@/lib/types";

export function TaskList({ tasks }: { tasks: Task[] }) {
  const [pending, start] = useTransition();

  if (!tasks?.length) {
    return <p className="text-sm text-neutral-600">No tasks yet.</p>;
  }

  return (
    <ul className="divide-y rounded border">
      {tasks.map((t) => (
        <li key={t.id} className="flex items-start gap-3 p-3">
          <input
            type="checkbox"
            defaultChecked={t.completed}
            onChange={(e) => start(() => toggleTask(t.id, e.currentTarget.checked))}
            aria-label={`Mark "${t.title}" as ${t.completed ? "incomplete" : "complete"}`}
          />

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">{t.title}</span>
              {t.points ? (
                <span className="text-xs text-neutral-500">+{t.points} pts</span>
              ) : null}
              <span className="ml-auto text-xs text-neutral-500 capitalize">
                {t.visibility}
              </span>
            </div>

            {t.description ? (
              <div className="text-sm text-neutral-700">{t.description}</div>
            ) : null}

            <div className="text-xs text-neutral-500">
              {t.due_date ? `Due ${t.due_date}` : "No due date"}
            </div>
          </div>

          <button
            onClick={() => start(() => deleteTask(t.id))}
            className="text-sm text-red-600 disabled:opacity-50"
            disabled={pending}
            aria-label={`Delete ${t.title}`}
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}

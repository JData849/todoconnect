"use client";

import { useTransition } from "react";
import { createTask } from "@/app/actions";

type Visibility = "private" | "shared";

export function TaskForm({ defaultVisibility = "private" }: { defaultVisibility?: Visibility }) {
  const [pending, start] = useTransition();

  return (
    <form
      action={(formData) => start(() => createTask(formData))}
      className="rounded border p-4 space-y-3"
    >
      <div className="grid gap-3 md:grid-cols-3">
        <input
          name="title"
          className="rounded border p-2"
          placeholder="Task title"
          required
          aria-label="Task title"
        />
        <input
          name="description"
          className="rounded border p-2 md:col-span-2"
          placeholder="Description (optional)"
          aria-label="Description"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <select
          name="visibility"
          defaultValue={defaultVisibility}
          className="rounded border p-2"
          aria-label="Visibility"
        >
          <option value="private">Private</option>
          <option value="shared">Shared</option>
        </select>

        <input
          name="points"
          type="number"
          min={0}
          className="rounded border p-2"
          placeholder="Points"
          aria-label="Points"
        />

        <input
          name="due_date"
          type="date"
          className="rounded border p-2"
          aria-label="Due date"
        />
      </div>

      <button
        type="submit"
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        disabled={pending}
      >
        {pending ? "Adding..." : "Add task"}
      </button>
    </form>
  );
}

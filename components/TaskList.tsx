"use client";

import { useState } from "react";
import { toggleTask } from "@/app/actions";

export default function TaskList({ tasks, mode }: { tasks: any[]; mode: "private" | "shared" }) {
  const [localTasks, setLocalTasks] = useState(tasks);

  // gentle “reward” sound
  const sound = typeof Audio !== "undefined"
    ? new Audio("/sounds/success.mp3")
    : null;

  async function handleToggle(taskId: string, checked: boolean) {
    // update instantly in UI
    setLocalTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: checked } : t))
    );

    // play sound + call server
    if (checked && sound) {
      sound.currentTime = 0;
      sound.play().catch(() => {});
    }

    await toggleTask(taskId, checked);
  }

  if (!localTasks || localTasks.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10">
        No {mode === "shared" ? "shared" : "private"} tasks yet.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 shadow-sm overflow-hidden bg-white">
      {localTasks.map((task) => (
        <li
          key={task.id}
          className={`flex items-center justify-between p-4 transition-all ${
            task.completed ? "bg-green-50" : "bg-white"
          } hover:bg-gray-50`}
        >
          {/* Left side: checkbox and info */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 accent-indigo-600 cursor-pointer"
              checked={task.completed}
              onChange={(e) => handleToggle(task.id, e.target.checked)}
            />

            <div>
              <p
                className={`font-medium ${
                  task.completed ? "line-through text-gray-400" : "text-gray-800"
                }`}
              >
                {task.title}
              </p>
              {task.description && (
                <p className="text-sm text-gray-500">{task.description}</p>
              )}
              {mode === "shared" && (
                <p className="text-xs text-gray-400">
                  Added by {task.owner_name || "Partner"}
                </p>
              )}
            </div>
          </div>

          {/* Right side: points */}
          <div className="flex items-center gap-2">
            {task.completed ? (
              <span className="text-green-600 text-sm font-semibold animate-pulse">
                +{task.points} pts
              </span>
            ) : (
              <span className="text-indigo-600 text-sm font-semibold">
                {task.points} pts
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

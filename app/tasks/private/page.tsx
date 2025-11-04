"use client";

import { useState, useTransition, useEffect } from "react";
import { createTask } from "@/app/actions";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

export default function PrivateTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  // ─── Fetch private tasks ─────────────────────────────
  useEffect(() => {
    const supabase = supabaseBrowser();
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("tasks")
        .select(
          `
          id,
          title,
          description,
          points,
          completed,
          visibility,
          created_at,
          owner:owner_id(full_name)
        `
        )
        .eq("visibility", "private")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      setTasks(data || []);
    };
    load();
  }, []);

  // ─── Create new private task ─────────────────────────
  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      await createTask(formData);
      router.refresh();
    });
  };

  // ─── Page Render ─────────────────────────────────────
  return (
    <main className="p-8 space-y-10 bg-gradient-to-br from-emerald-50 via-white to-emerald-100 min-h-screen">
      {/* HEADER */}
      <section className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          Your Personal Tasks
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Keep track of your personal goals, chores, and habits.  
          Each task you complete boosts your <span className="font-semibold">individual points</span>  
          and helps build consistency every day 🌿
        </p>
      </section>

      {/* FORM */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto rounded-2xl border border-emerald-100 bg-white p-8 shadow-xl space-y-6"
      >
        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
          🌱 Add a Personal Task
        </h2>
        <form
          action={(formData) => handleSubmit(formData)}
          className="space-y-6"
        >
          <div className="grid md:grid-cols-2 gap-5">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Task Title
              </label>
              <input
                name="title"
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-400 outline-none"
                placeholder="e.g. Morning workout"
                required
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Points Reward
              </label>
              <input
                name="points"
                type="number"
                min={0}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-400 outline-none"
                placeholder="e.g. 20"
              />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              rows={2}
              className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-400 outline-none resize-none"
              placeholder="Optional task details..."
            ></textarea>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Due Date
              </label>
              <input
                name="due_date"
                type="date"
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-400 outline-none"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Visibility
              </label>
              <select
                name="visibility"
                defaultValue="private"
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-400 outline-none"
              >
                <option value="private">Private</option>
                <option value="shared">Shared</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-emerald-600 py-3 text-white font-semibold shadow-md hover:bg-emerald-700 transition disabled:opacity-60"
          >
            {pending ? "Adding Task..." : "Add Private Task"}
          </button>
        </form>
      </motion.section>

      {/* TASK LIST */}
      <section className="max-w-5xl mx-auto space-y-5">
        <h2 className="text-xl font-semibold text-gray-800 text-center">
          Your Personal Taskboard
        </h2>

        <AnimatePresence>
          {tasks.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-500 mt-6"
            >
              No personal tasks yet. Create one above to get started!
            </motion.p>
          ) : (
            <motion.ul
              layout
              className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden"
            >
              {tasks.map((task) => (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className={`p-5 flex items-start justify-between ${
                    task.completed ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <p
                      className={`font-medium text-gray-800 ${
                        task.completed ? "line-through text-gray-400" : ""
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-sm text-gray-500">{task.description}</p>
                    )}
                    <p className="text-xs text-gray-400">
                      Created {new Date(task.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${
                        task.completed ? "text-green-600" : "text-emerald-600"
                      }`}
                    >
                      {task.points} pts
                    </p>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </section>

      {/* INFO SECTION */}
      <section className="max-w-3xl mx-auto text-center mt-16 space-y-3">
        <h3 className="text-lg font-semibold text-gray-800">
          Why Private Tasks Matter
        </h3>
        <p className="text-gray-600 text-sm max-w-2xl mx-auto leading-relaxed">
          Private tasks are for your personal growth, habits, and small wins.  
          You control the pace and earn points towards your <span className="font-semibold">individual balance</span>.  
          Use this space to stay mindful, consistent, and reward yourself 🌸
        </p>
      </section>
    </main>
  );
}

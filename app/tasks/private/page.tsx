"use client";

import { useState, useTransition, useEffect } from "react";
import { createTask, toggleTask } from "@/app/actions";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

export default function PrivateTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [pending, startTransition] = useTransition();
  const [personalPoints, setPersonalPoints] = useState<number>(0);
  const router = useRouter();

  // soft dopamine sound
  const sound = typeof Audio !== "undefined" ? new Audio("/sounds/success.mp3") : null;

  // ─── Fetch private tasks + user points ───────────────────────────────
  useEffect(() => {
    const supabase = supabaseBrowser();
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: balance } = await supabase
        .from("points_balance")
        .select("balance")
        .eq("user_id", user.id)
        .maybeSingle();
      setPersonalPoints(balance?.balance ?? 0);

      const { data } = await supabase
        .from("tasks")
        .select(`
          id,
          title,
          description,
          points,
          completed,
          visibility,
          created_at
        `)
        .eq("visibility", "private")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      setTasks(data || []);
    };
    load();
  }, []);

  // ─── Handle create ─────────────────────────────
  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      await createTask(formData);
      router.refresh();
    });
  };

  // ─── Handle toggle ─────────────────────────────
  const handleToggle = async (taskId: string, checked: boolean, points: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: checked } : t))
    );

    if (checked && sound) {
      sound.currentTime = 0;
      sound.play().catch(() => {});
    }

    await toggleTask(taskId, checked);
    setPersonalPoints((prev) => prev + (checked ? points : -points));
  };

  // ─── Render ─────────────────────────────
  return (
    <main className="p-8 space-y-10 bg-gradient-to-br from-pink-50 via-white to-pink-100 min-h-screen">
      {/* HEADER */}
      <section className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          My Private Tasks
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Keep track of your own goals and chores privately.  
          Every completed task boosts your{" "}
          <span className="font-semibold text-pink-600">personal points</span> 🌱
        </p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-3 bg-white shadow-md rounded-full px-6 py-3 mt-4 border border-pink-100"
        >
          <span className="text-sm text-gray-500 uppercase tracking-wide">
            My Points
          </span>
          <span className="text-2xl font-bold text-pink-600">
            {personalPoints.toLocaleString()}
          </span>
        </motion.div>
      </section>

      {/* FORM */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto rounded-2xl border border-pink-100 bg-white p-8 shadow-xl space-y-6"
      >
        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
          🪄 Create a Private Task
        </h2>
        <form action={(formData) => handleSubmit(formData)} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-5">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Task Title
              </label>
              <input
                name="title"
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
                placeholder="e.g. Finish laundry"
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
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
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
              className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none resize-none"
              placeholder="Optional notes or motivation..."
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
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
              />
            </div>
            <input type="hidden" name="visibility" value="private" />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-pink-600 py-3 text-white font-semibold shadow-md hover:bg-pink-700 transition disabled:opacity-60"
          >
            {pending ? "Adding Task..." : "Add Private Task"}
          </button>
        </form>
      </motion.section>

      {/* TASK LIST */}
      <section className="max-w-5xl mx-auto space-y-5">
        <h2 className="text-xl font-semibold text-gray-800 text-center">
          My Private Task List
        </h2>

        <AnimatePresence>
          {tasks.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-500 mt-6"
            >
              No private tasks yet. Start by creating one above!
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
                    task.completed ? "bg-green-50" : "bg-white"
                  } hover:bg-gray-50 transition`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-5 w-5 accent-pink-600 cursor-pointer"
                      checked={task.completed}
                      onChange={(e) =>
                        handleToggle(task.id, e.target.checked, task.points)
                      }
                    />
                    <div>
                      <p
                        className={`font-medium ${
                          task.completed
                            ? "line-through text-gray-400"
                            : "text-gray-800"
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-sm text-gray-500">{task.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${
                        task.completed ? "text-green-600" : "text-pink-600"
                      }`}
                    >
                      {task.points} pts
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(task.created_at).toLocaleDateString()}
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
        <h3 className="text-lg font-semibold text-gray-800">How Private Tasks Work</h3>
        <p className="text-gray-600 text-sm max-w-2xl mx-auto leading-relaxed">
          Private tasks are just for you — track progress, reward yourself, and  
          boost your <span className="font-semibold">personal points</span> balance.  
          Each completed task fuels your motivation and helps you reach goals faster 🌸
        </p>
      </section>
    </main>
  );
}

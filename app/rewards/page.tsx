"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import { createReward, redeemReward } from "@/app/actions";
import { motion, AnimatePresence } from "framer-motion";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function RewardsPage() {
  const [rewards, setRewards] = useState<any[]>([]);
  const [scope, setScope] = useState<"personal" | "team">("personal");
  const [points, setPoints] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  // 🔊 Sound ref
  const audioRef = useRef<HTMLAudioElement>(null);

  // ──────────────────────────────────────────────
  // Fetch rewards + points
  useEffect(() => {
    const load = async () => {
      const supabase = supabaseBrowser();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // points
      const { data: balanceData } = await supabase
        .from(scope === "team" ? "team_points" : "points_balance")
        .select(scope === "team" ? "total_points" : "balance")
        .eq(scope === "team" ? "team_id" : "user_id", user.id)
        .maybeSingle();

      let balance = 0;
      if (balanceData) {
        if (scope === "team" && "total_points" in (balanceData as any)) {
          balance = (balanceData as any).total_points;
        } else if ("balance" in (balanceData as any)) {
          balance = (balanceData as any).balance;
        }
      }
      setPoints(balance);

      // partner / team link
      const { data: profile } = await supabase
        .from("profiles")
        .select("partner_id")
        .eq("id", user.id)
        .single();

      let query = supabase.from("rewards").select("*");

      if (scope === "personal") {
        query = query.eq("user_id", user.id);
      } else {
        const teamId =
          profile?.partner_id && user.id
            ? user.id < profile.partner_id
              ? user.id
              : profile.partner_id
            : null;
        if (teamId)
          query = supabase.from("team_rewards").select("*").eq("team_id", teamId);
      }

      const { data } = await query.order("created_at", { ascending: false });
      setRewards(data || []);
    };

    load();
  }, [scope]);

  // ──────────────────────────────────────────────
  // Add new reward
  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      await createReward(formData);
      router.refresh();
    });
  };

  // ──────────────────────────────────────────────
  // Redeem reward
  const handleRedeem = async (reward: any) => {
    if (points < reward.cost) {
      showToast("Not enough points to redeem this reward ❌");
      return;
    }

    startTransition(async () => {
      await redeemReward(reward.id, scope === "team");
      triggerConfetti();
      playChime();
      showToast("🎉 Reward redeemed successfully!");
      router.refresh();
    });
  };

  // ──────────────────────────────────────────────
  // Feedback effects
  const playChime = () => {
    const el = audioRef.current;
    if (el) {
      el.currentTime = 0;
      el.volume = 0.7;
      el.play().catch(() => {});
    }
  };

  const triggerConfetti = () => {
    const duration = 900;
    const end = Date.now() + duration;
    const colors = ["#FBBF24", "#F59E0B", "#FDE68A", "#FFF7ED"];

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });

      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // ──────────────────────────────────────────────
  // UI Render
  return (
    <main className="p-8 space-y-10 bg-linear-to-br from-amber-50 via-white to-amber-100 min-h-screen relative">
      {/* 🔊 preload sound */}
      <audio ref={audioRef} src="/sounds/level-up-05-326133.mp3" preload="auto" />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-amber-600 text-white px-6 py-3 rounded-full shadow-lg font-medium"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <section className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          Rewards & Treats
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Celebrate your progress — transform effort into happiness.  
          Earn, save, and redeem for personal or team experiences 🎁
        </p>
      </section>

      {/* Toggle personal/team */}
      <div className="flex justify-center gap-3 mt-4">
        <button
          onClick={() => setScope("personal")}
          className={`px-5 py-2 rounded-full font-medium transition ${
            scope === "personal"
              ? "bg-amber-600 text-white shadow-md"
              : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
          }`}
        >
          Personal
        </button>
        <button
          onClick={() => setScope("team")}
          className={`px-5 py-2 rounded-full font-medium transition ${
            scope === "team"
              ? "bg-amber-600 text-white shadow-md"
              : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
          }`}
        >
          Team
        </button>
      </div>

      {/* Points Balance */}
      <section className="max-w-md mx-auto text-center p-6 rounded-2xl bg-white shadow-sm border border-amber-100">
        <h3 className="text-sm text-gray-600 uppercase tracking-wide">
          {scope === "team" ? "Team Points" : "Your Points"}
        </h3>
        <p className="text-4xl font-bold text-amber-600 mt-1">
          {points.toLocaleString()}
        </p>
      </section>

      {/* Reward Form */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto rounded-2xl border border-amber-100 bg-white p-8 shadow-xl space-y-6"
      >
        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
          🌟 Add a New {scope === "team" ? "Team" : "Personal"} Reward
        </h2>

        <form action={(formData) => handleSubmit(formData)} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-5">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Reward Title
              </label>
              <input
                name="title"
                required
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-amber-400 outline-none"
                placeholder="e.g. Movie Night, Pizza Party"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Cost (points)
              </label>
              <input
                name="cost"
                type="number"
                min={0}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-amber-400 outline-none"
                placeholder="e.g. 200"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Emoji / Icon
              </label>
              <select
                name="emoji"
                className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-amber-400 outline-none"
                defaultValue="🎁"
              >
                <option value="🎁">🎁 General</option>
                <option value="☕">☕ Relax</option>
                <option value="🍽️">🍽️ Food</option>
                <option value="🎮">🎮 Fun</option>
                <option value="🛍️">🛍️ Shopping</option>
                <option value="🌇">🌇 Experience</option>
              </select>
            </div>
            <input type="hidden" name="scope" value={scope} />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-amber-600 py-3 text-white font-semibold shadow-md hover:bg-amber-700 transition disabled:opacity-60"
          >
            {pending ? "Adding Reward..." : "Add Reward"}
          </button>
        </form>
      </motion.section>

      {/* Reward List */}
      <section className="max-w-5xl mx-auto space-y-5">
        <h2 className="text-xl font-semibold text-gray-800 text-center">
          {scope === "team" ? "Team Rewards" : "Your Rewards"}
        </h2>

        <AnimatePresence>
          {rewards.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-500 mt-6"
            >
              No {scope} rewards yet — add one above!
            </motion.p>
          ) : (
            <motion.div
              layout
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4"
            >
              {rewards.map((r) => {
                const progress = Math.min((points / r.cost) * 100, 100);
                return (
                  <motion.div
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className={`group rounded-2xl p-6 border shadow-md bg-white hover:shadow-lg transition ${
                      r.redeemed ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-2xl">{r.title.split(" ")[0]}</span>
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          r.redeemed
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {r.redeemed ? "Redeemed" : "Available"}
                      </span>
                    </div>
                    <p className="text-gray-800 font-medium mt-3 truncate">
                      {r.title.replace(/^[^\s]+\s*/, "") || "Untitled"}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Cost: {r.cost} pts
                    </p>

                    {/* Progress bar */}
                    <div className="w-full h-2 mt-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-amber-500 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {progress < 100
                        ? `${Math.round(progress)}% to unlock`
                        : "Ready to redeem!"}
                    </p>

                    <div className="mt-4">
                      <button
                        disabled={r.redeemed}
                        onClick={() => handleRedeem(r)}
                        className={`w-full rounded-lg py-2 font-semibold text-sm transition ${
                          r.redeemed
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                            : "bg-amber-600 text-white hover:bg-amber-700"
                        }`}
                      >
                        {r.redeemed ? "Already Redeemed" : "Redeem Reward"}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Footer Info */}
      <section className="max-w-3xl mx-auto text-center mt-16 space-y-3">
        <h3 className="text-lg font-semibold text-gray-800">
          Why Rewards Matter
        </h3>
        <p className="text-gray-600 text-sm max-w-2xl mx-auto leading-relaxed">
          Rewards transform effort into happiness.  
          Each point earned is a reminder that progress deserves to be celebrated.
          Together, you and your partner are building consistency, joy, and teamwork.
        </p>
      </section>
    </main>
  );
}

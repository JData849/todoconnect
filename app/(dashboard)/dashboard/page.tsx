import { supabaseServerAction } from "@/lib/supabaseServerAction";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await supabaseServerAction();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="p-8 text-center text-gray-600">
        Please log in to view your dashboard.
      </main>
    );
  }

  // ────────────────────────────────
  //  USER + TEAM DATA
  // ────────────────────────────────
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, partner_id, partner:partner_id(full_name)")
    .eq("id", user.id)
    .single();

  const userName = profile?.full_name ?? "You";
  const partnerData = (profile?.partner as any) ?? null;
  const partnerName = Array.isArray(partnerData)
    ? partnerData[0]?.full_name ?? "Partner"
    : partnerData?.full_name ?? "Partner";

  const teamId =
    profile?.partner_id && user.id
      ? user.id < profile.partner_id
        ? user.id
        : profile.partner_id
      : null;

  // ────────────────────────────────
  //  POINTS + MOOD SUMMARY
  // ────────────────────────────────
  let teamPoints = 0;
  let userBalance = 0;

  if (teamId) {
    const { data: teamData } = await supabase
      .from("team_points")
      .select("total_points")
      .eq("team_id", teamId)
      .maybeSingle();
    teamPoints = teamData?.total_points ?? 0;
  }

  const { data: personalBalance } = await supabase
    .from("points_balance")
    .select("balance")
    .eq("user_id", user.id)
    .maybeSingle();
  userBalance = personalBalance?.balance ?? 0;

  const { data: moodData } = await supabase
    .from("moods")
    .select("mood, note, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);

  const latestMood = moodData?.[0]?.mood ?? "neutral";

  // ────────────────────────────────
  //  TASK SNAPSHOT (PRIVATE + SHARED)
  // ────────────────────────────────
  const { data: tasks } = await supabase
    .from("tasks")
    .select(
      `
        id,
        title,
        description,
        points,
        completed,
        visibility,
        due_date,
        created_at,
        owner:owner_id(full_name)
      `
    )
    .or(`owner_id.eq.${user.id},partner_id.eq.${user.id}`)
    .order("created_at", { ascending: false });

  const activeTasks = (tasks || []).filter((t) => !t.completed);
  const completedTasks = (tasks || []).filter((t) => t.completed);
  const sharedTasks = (tasks || []).filter((t) => t.visibility === "shared");

  // ────────────────────────────────
  //  REWARD SNAPSHOT
  // ────────────────────────────────
  const { data: rewards } = await supabase
    .from("rewards")
    .select("id, title, cost, redeemed")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(3);

  // ────────────────────────────────
  //  UI RENDER
  // ────────────────────────────────
  return (
    <main className="p-8 space-y-8 bg-gray-50 min-h-screen">
      {/* ─── User Overview ─────────────────────────────── */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="rounded-lg bg-white border p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-1">Hello, {userName}</h2>
          <p className="text-sm text-gray-500">Your current balance:</p>
          <p className="text-3xl font-bold text-indigo-600 mt-2">
            {userBalance.toLocaleString()} pts
          </p>
        </div>

        <div className="rounded-lg bg-white border p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-1">Mood Tracker</h2>
          <p className="text-sm text-gray-500">Your last recorded mood:</p>
          <p className="text-2xl mt-2">
            {latestMood === "happy"
              ? "😊 Happy"
              : latestMood === "calm"
              ? "😌 Calm"
              : latestMood === "tired"
              ? "😴 Tired"
              : "🙂 Neutral"}
          </p>
          <Link
            href="/mood"
            className="text-indigo-600 text-sm mt-3 inline-block hover:underline"
          >
            Update mood →
          </Link>
        </div>

        <div className="rounded-lg bg-white border p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-1">Team Summary</h2>
          <p className="text-sm text-gray-500">You and {partnerName}</p>
          <p className="text-3xl font-bold text-indigo-600 mt-2">
            {teamPoints.toLocaleString()} pts
          </p>
          <Link
            href="/tasks/shared"
            className="text-indigo-600 text-sm mt-3 inline-block hover:underline"
          >
            View shared tasks →
          </Link>
        </div>
      </section>

      {/* ─── Tasks Overview ─────────────────────────────── */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-3">
          Upcoming & Shared Tasks
        </h2>
        {activeTasks.length === 0 ? (
          <p className="text-gray-500">You have no active tasks right now.</p>
        ) : (
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white shadow-sm">
            {activeTasks.slice(0, 5).map((task) => (
              <li
                key={task.id}
                className="flex justify-between items-center p-4"
              >
                <div>
                  <p className="font-medium text-gray-800">{task.title}</p>
                  {task.due_date && (
                    <p className="text-xs text-gray-400">
                      Due: {new Date(task.due_date).toLocaleDateString()}
                    </p>
                  )}
                  <p className="text-xs text-gray-400">
                    {task.visibility === "shared"
                      ? "👥 Shared task"
                      : "🔒 Private"}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    task.visibility === "shared"
                      ? "text-indigo-600"
                      : "text-green-600"
                  }`}
                >
                  {task.points} pts
                </span>
              </li>
            ))}
          </ul>
        )}

        {activeTasks.length > 5 && (
          <Link
            href="/tasks/private"
            className="text-indigo-600 text-sm mt-3 inline-block hover:underline"
          >
            View all tasks →
          </Link>
        )}
      </section>

      {/* ─── Rewards Snapshot ───────────────────────────── */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-3">Recent Rewards</h2>
        {rewards && rewards.length > 0 ? (
          <ul className="grid md:grid-cols-3 gap-4">
            {rewards.map((reward) => (
              <li
                key={reward.id}
                className={`rounded-lg border p-4 shadow-sm bg-white ${
                  reward.redeemed ? "opacity-60" : ""
                }`}
              >
                <h3 className="font-medium text-gray-800">{reward.title}</h3>
                <p className="text-sm text-gray-500">
                  Cost: {reward.cost.toLocaleString()} pts
                </p>
                <p
                  className={`text-xs mt-2 font-semibold ${
                    reward.redeemed
                      ? "text-green-600"
                      : "text-indigo-600"
                  }`}
                >
                  {reward.redeemed ? "Redeemed" : "Available"}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No rewards yet.</p>
        )}
        <Link
          href="/rewards"
          className="text-indigo-600 text-sm mt-3 inline-block hover:underline"
        >
          View all rewards →
        </Link>
      </section>

      {/* ─── Quick Links ─────────────────────────────── */}
      <section className="pt-6 border-t text-sm text-center text-gray-500">
        <p>
          <Link href="/tasks/private" className="text-indigo-600 hover:underline">
            Private Tasks
          </Link>{" "}
          •{" "}
          <Link href="/tasks/shared" className="text-indigo-600 hover:underline">
            Shared Tasks
          </Link>{" "}
          •{" "}
          <Link href="/rewards" className="text-indigo-600 hover:underline">
            Rewards
          </Link>{" "}
          •{" "}
          <Link href="/mood" className="text-indigo-600 hover:underline">
            Mood
          </Link>
        </p>
      </section>
    </main>
  );
}

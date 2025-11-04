import { supabaseServerAction } from "@/lib/supabaseServerAction";

export default async function PointsHistoryPage() {
  const supabase = await supabaseServerAction();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <p className="p-8">Please log in.</p>;

  const { data: logs } = await supabase
    .from("points_log")
    .select("change, reason, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold text-center">Points History</h1>
      {!logs?.length ? (
        <p className="text-center text-gray-500">No points history yet.</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {logs.map((log) => (
            <li key={log.created_at} className="py-2 flex justify-between text-sm">
              <span>{log.reason}</span>
              <span className="font-semibold">
                {log.change > 0 ? "+" : ""}
                {log.change} pts
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

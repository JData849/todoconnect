import { supabaseServerAction } from "@/lib/supabaseServerAction";

interface SharedTask {
  id: string;
  title: string;
  description: string | null;
  points: number;
  completed: boolean;
  visibility: "private" | "shared";
  created_at: string;
  owner_id: string;
  partner_id: string | null;
  owner?: { full_name?: string | null };
}

export default async function SharedTasksPage() {
  const supabase = await supabaseServerAction();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="p-8 text-center">
        <p className="text-gray-600">Please log in to view shared tasks.</p>
      </main>
    );
  }

  // Get partner to compute team_id
  const { data: profile } = await supabase
    .from("profiles")
    .select("partner_id, full_name")
    .eq("id", user.id)
    .single();

  const teamId =
    profile?.partner_id && user.id
      ? user.id < profile.partner_id
        ? user.id
        : profile.partner_id
      : null;

  // Fetch team points
  let teamPoints = 0;
  if (teamId) {
    const { data: teamData } = await supabase
      .from("team_points")
      .select("total_points")
      .eq("team_id", teamId)
      .maybeSingle();
    teamPoints = teamData?.total_points ?? 0;
  }

  // Fetch shared tasks visible to both partners
  const { data: rawTasks, error } = await supabase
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
        owner_id,
        partner_id,
        owner:owner_id(full_name)
      `
    )
    .eq("visibility", "shared")
    .or(`owner_id.eq.${user.id},partner_id.eq.${user.id}`)
    .order("created_at", { ascending: false });

  const tasks = (rawTasks as SharedTask[]) || [];

  if (error) {
    console.error("Error loading shared tasks:", error);
    return (
      <main className="p-8 text-center text-red-600">
        <p>Could not load shared tasks.</p>
      </main>
    );
  }

  return (
    <main className="p-8 space-y-8">
      {/* Header with team points */}
      <section className="rounded-xl border border-gray-200 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Shared Tasks</h1>
            <p className="text-sm text-gray-500">
              Tasks visible to both you and your partner
            </p>
          </div>
          <div className="flex flex-col items-center sm:items-end">
            <span className="text-sm text-gray-500 uppercase tracking-wide">
              Team Points
            </span>
            <span className="text-3xl font-bold text-indigo-600">
              {teamPoints.toLocaleString()}
            </span>
          </div>
        </div>
      </section>

      {/* Shared task list */}
      {!tasks || tasks.length === 0 ? (
        <p className="text-gray-500 text-center mt-10">No shared tasks yet.</p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 shadow-sm overflow-hidden bg-white">
          {tasks.map((task) => (
            <li
              key={task.id}
              className={`flex items-center justify-between p-4 ${
                task.completed ? "bg-gray-50" : "bg-white"
              }`}
            >
              <div className="flex flex-col gap-1">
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
                <p className="text-xs text-gray-400">
                  Added by {task.owner?.full_name || "Partner"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-sm font-semibold ${
                    task.completed ? "text-green-600" : "text-indigo-600"
                  }`}
                >
                  {task.points} pts
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

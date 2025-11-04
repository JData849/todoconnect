import { supabaseServer } from "@/lib/supabaseServer";
import { MoodForm } from "@/components/MoodForm";

export default async function MoodPage() {
  const s = supabaseServer();
  const { data: { user } } = await s.auth.getUser();
  const { data: moods } = await s
    .from("moods")
    .select("*")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false })
    .limit(14);

  return (
    <main className="space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Mood</h1>
      <MoodForm />
      <ul className="divide-y rounded border">
        {(moods ?? []).map((m: any) => (
          <li key={m.id} className="p-3 text-sm">
            <strong className="capitalize">{m.mood}</strong>
            {m.note ? <span className="text-neutral-600"> — {m.note}</span> : null}
            <span className="ml-2 text-neutral-500">{new Date(m.created_at).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}

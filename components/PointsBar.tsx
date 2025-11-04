"use client";
import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function PointsBar() {
  const [points, setPoints] = useState(0);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    async function fetchPoints() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("points_balance")
        .select("balance")
        .eq("profile_id", user.id)
        .single();
      setPoints(data?.balance ?? 0);
    }

    fetchPoints();

    // realtime subscription to any change in points_log
    const sub = supabase
      .channel("points-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "points_log" },
        () => fetchPoints()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(sub);
    };
  }, []);

  const max = 100;
  const width = Math.min((points / max) * 100, 100);

  return (
    <div className="rounded bg-gray-100 p-2">
      <div className="text-xs font-medium mb-1">
        Points Progress ({points}/{max})
      </div>
      <div className="h-3 bg-gray-300 rounded">
        <div
          className="h-3 bg-green-500 rounded transition-all"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

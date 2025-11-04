"use server";

import { revalidatePath } from "next/cache";
import { supabaseServerAction } from "@/lib/supabaseServerAction";

/* ----------------------------- TASKS ----------------------------- */
export async function createTask(form: FormData) {
  const supabase = await supabaseServerAction();
  const { data: { user }, error: userErr } = await supabase.auth.getUser();
  console.log("User in action:", user, userErr);
  if (!user) return { error: "Not authenticated" };

  const title = String(form.get("title") || "").trim();
  const description = String(form.get("description") || "");
  const visibility = (String(form.get("visibility") || "private") as "private" | "shared");
  const points = Number(form.get("points") || 0);
  const due_date = form.get("due_date") ? String(form.get("due_date")) : null;

  if (!title) return { error: "Missing title" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("partner_id")
    .eq("id", user.id)
    .single();

  const { error } = await supabase.from("tasks").insert({
    title,
    description,
    visibility,
    points,
    due_date,
    owner_id: user.id,
    partner_id: visibility === "shared" ? profile?.partner_id ?? null : null,
  });

  if (error) console.error("Insert error:", error);
  await revalidatePath("/tasks/shared");
  await revalidatePath("/tasks/private");
  return { success: true };
}

export async function toggleTask(taskId: string, completed: boolean) {
  const supabase = await supabaseServerAction();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  // Get task details
  const { data: task } = await supabase
    .from("tasks")
    .select("points, visibility, owner_id, partner_id")
    .eq("id", taskId)
    .single();

  if (!task) return;

  // Update task completion
  await supabase.from("tasks").update({ completed }).eq("id", taskId);

  // Award points only when marking as complete
  if (completed && task.points > 0) {
    if (task.visibility === "shared" && task.partner_id) {
      const teamId =
        task.owner_id < task.partner_id ? task.owner_id : task.partner_id;

      // Upsert team points
      await supabase
        .from("team_points")
        .upsert(
          { team_id: teamId, total_points: task.points },
          { onConflict: "team_id" }
        )
        .select("total_points")
        .then(async ({ data: existing }) => {
          if (existing && existing.length) {
            await supabase
              .from("team_points")
              .update({
                total_points: existing[0].total_points + task.points,
              })
              .eq("team_id", teamId);
          }
        });
    } else {
      await supabase.from("points_log").insert({
        user_id: user.id,
        points_change: task.points,
        reason: `Completed "${taskId}"`,
      });
    }
  }

  await revalidatePath("/tasks/shared");
  await revalidatePath("/tasks/private");
  await revalidatePath("/dashboard");
}


export async function deleteTask(taskId: string) {
  const supabase = await supabaseServerAction();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("tasks").delete().eq("id", taskId);
  await revalidatePath("/tasks/shared");
  await revalidatePath("/tasks/private");
}

/* ----------------------------- REWARDS ----------------------------- */
export async function createReward(form: FormData) {
  const supabase = await supabaseServerAction();
  const title = String(form.get("title") || "").trim();
  const cost = Number(form.get("cost") || 0);
  const emoji = String(form.get("emoji") || "🎁");
  const scope = String(form.get("scope") || "personal");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !title) return;

  if (scope === "personal") {
    await supabase.from("rewards").insert({
      user_id: user.id,
      title: `${emoji} ${title}`,
      cost,
      redeemed: false,
    });
  } else {
    const { data: partner } = await supabase
      .from("profiles")
      .select("partner_id")
      .eq("id", user.id)
      .single();

    if (partner?.partner_id) {
      const teamId = user.id < partner.partner_id ? user.id : partner.partner_id;
      await supabase.from("team_rewards").insert({
        team_id: teamId,
        title: `${emoji} ${title}`,
        cost,
        redeemed: false,
      });
    }
  }

  await revalidatePath("/rewards");
  return { success: true };
}

export async function redeemReward(id: string, teamMode: boolean = false) {
  const supabase = await supabaseServerAction();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  if (teamMode) {
    await supabase.from("team_rewards").update({ redeemed: true }).eq("id", id);
  } else {
    await supabase.from("rewards").update({ redeemed: true }).eq("id", id);
  }

  await revalidatePath("/rewards");
}

/* ----------------------------- MOODS ----------------------------- */
export async function logMood(form: FormData) {
  const supabase = await supabaseServerAction();
  const mood = String(form.get("mood") || "calm") as string;
  const note = String(form.get("note") || "");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("moods").insert({ user_id: user.id, mood, note: note || null });
  await revalidatePath("/mood");
}

/* ----------------------------- LINK PARTNER ----------------------------- */
export async function linkPartner(form: FormData) {
  const supabase = await supabaseServerAction();
  const email = String(form.get("email") || "").trim().toLowerCase();

  const { data: { user },error: userErr } = await supabase.auth.getUser();
  if (userErr || !user || !email) {
    console.log("Invalid or missing user/email", userErr);
    return;
  }

  // Log all profiles to see what Supabase actually returns in this session
  const { data: allProfiles, error: allErr } = await supabase
    .from("profiles")
    .select("id, email, full_name, partner_id");

  console.log("All profiles fetched via Supabase:", allProfiles, allErr);

  // Try match
  const { data: targetProfile, error: targetError } = await supabase
    .from("profiles")
    .select("id, email")
    .ilike("email", email)
    .maybeSingle();

  console.log("Querying for:", email);
  console.log("Query result:", targetProfile, targetError);

  if (!targetProfile?.id) {
    console.log("No profile found for:", email);
    return;
  }

  const targetId = targetProfile.id;
  if (targetId === user.id) {
    console.log("Cannot link to yourself");
    return;
  }

  const { error: updateA } = await supabase
    .from("profiles")
    .update({ partner_id: targetId })
    .eq("id", user.id);

  const { error: updateB } = await supabase
    .from("profiles")
    .update({ partner_id: user.id })
    .eq("id", targetId);

  console.log("Update results:", updateA, updateB);
  await revalidatePath("/link-partner");
}


/* ----------------------------- POINTS & BALANCE ----------------------------- */
export async function resetPoints() {
  const supabase = await supabaseServerAction();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("points_log").delete().eq("user_id", user.id);
  await revalidatePath("/dashboard");
}

export async function addPoints(userId: string, points: number, reason: string) {
  const supabase = await supabaseServerAction();
  await supabase.from("points_log").insert({
    user_id: userId,
    points_change: points,
    reason,
  });
  await revalidatePath("/dashboard");
}

export async function deductPoints(userId: string, points: number, reason: string) {
  const supabase = await supabaseServerAction();
  await supabase.from("points_log").insert({
    user_id: userId,
    points_change: -Math.abs(points),
    reason,
  });
  await revalidatePath("/dashboard");
}

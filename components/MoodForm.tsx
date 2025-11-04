"use client";
import { useTransition } from "react";
import { logMood } from "@/app/actions";

export function MoodForm() {
  const [pending, start] = useTransition();
  return (
    <form action={(fd)=>start(()=>logMood(fd))} className="rounded border p-4 space-y-3 max-w-lg">
      <select name="mood" className="rounded border p-2">
        <option value="happy">Happy</option>
        <option value="calm">Calm</option>
        <option value="tired">Tired</option>
        <option value="stressed">Stressed</option>
      </select>
      <input name="note" className="w-full rounded border p-2" placeholder="Optional note" />
      <button className="rounded bg-black px-4 py-2 text-white disabled:opacity-50" disabled={pending}>
        {pending ? "Logging..." : "Log mood"}
      </button>
    </form>
  );
}

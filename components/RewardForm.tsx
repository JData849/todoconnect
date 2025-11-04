"use client";

import { useTransition } from "react";
import { createReward } from "@/app/actions";

export default function RewardForm() {
  const [pending, start] = useTransition();

  async function handleSubmit(formData: FormData) {
    await createReward(formData);
    // Force reload to show new reward
    window.location.reload();
  }

  return (
    <form
      action={(formData) => start(() => handleSubmit(formData))}
      className="rounded-lg border border-gray-200 p-6 bg-white shadow-sm space-y-4"
    >
      <h3 className="text-lg font-semibold text-gray-800">Add New Reward</h3>

      {/* Title & Cost */}
      <div className="grid md:grid-cols-3 gap-3">
        <input
          name="title"
          className="rounded border p-2 md:col-span-2"
          placeholder="Reward title"
          required
          aria-label="Reward title"
        />
        <input
          name="cost"
          type="number"
          min={0}
          className="rounded border p-2"
          placeholder="Cost"
          aria-label="Cost"
        />
      </div>

      {/* Emoji + Reward Type */}
      <div className="grid md:grid-cols-3 gap-3">
        <select
          name="emoji"
          className="rounded border p-2"
          defaultValue="🎁"
          aria-label="Emoji"
        >
          <option value="🎁">🎁 General</option>
          <option value="☕">☕ Relax</option>
          <option value="🎮">🎮 Fun</option>
          <option value="🍽️">🍽️ Food</option>
          <option value="🛍️">🛍️ Shopping</option>
          <option value="🎬">🎬 Entertainment</option>
        </select>

        <select
          name="scope"
          className="rounded border p-2 md:col-span-2"
          defaultValue="personal"
          aria-label="Reward Type"
        >
          <option value="personal">Personal</option>
          <option value="team">Team</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Adding..." : "Add Reward"}
      </button>
    </form>
  );
}

"use client";
import type { Reward } from "@/lib/types";
import { useTransition } from "react";
import { redeemReward } from "@/app/actions";

export function RewardList({ rewards }: { rewards: Reward[] }) {
  const [pending, start] = useTransition();
  if (!rewards.length) return <p className="text-sm text-neutral-600">No rewards yet.</p>;
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {rewards.map(r => (
        <li key={r.id} className="rounded border p-4">
          <div className="font-medium">{r.title}</div>
          <div className="text-sm text-neutral-600">Cost: {r.cost} pts</div>
          <button
            className="mt-2 rounded border px-3 py-1 text-sm disabled:opacity-50"
            onClick={() => start(()=>redeemReward(r.id))}
            disabled={pending || r.redeemed}
          >
            {r.redeemed ? "Redeemed" : "Redeem"}
          </button>
        </li>
      ))}
    </ul>
  );
}

"use client";
import { useTransition } from "react";
import { linkPartner } from "@/app/actions";

export default function LinkPartnerForm() {
  const [pending, start] = useTransition();

  return (
    <form
      action={(formData) => start(() => linkPartner(formData))}
      className="rounded border p-4 bg-white shadow-sm space-y-3"
    >
      <h3 className="font-semibold text-gray-800">Link your partner</h3>
      <input
        name="email"
        type="email"
        required
        placeholder="Partner's email"
        className="border rounded p-2 w-full"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-indigo-600 text-white px-4 py-2 disabled:opacity-50"
      >
        {pending ? "Linking..." : "Link Partner"}
      </button>
    </form>
  );
}

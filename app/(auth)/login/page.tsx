"use client";

import { useEffect, useState, FormEvent } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

export default function LoginPage() {
  const supabase = supabaseBrowser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Optional: log auth transitions for debugging
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      // console.debug("auth change:", _e, !!session);
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase]); // <-- if your editor complains, rename to supabase

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        return;
      }

      // If email confirmation is required, data.session may be null
      const redirect = new URLSearchParams(window.location.search).get("redirect") ?? "/";
      window.location.assign(redirect);
    } catch (err: any) {
      setError(err?.message ?? "Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-lg border p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Log in</h1>

        <input
          className="w-full rounded border p-2"
          placeholder="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="w-full rounded border p-2"
          placeholder="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          className="w-full rounded bg-black p-2 text-white disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Continue"}
        </button>

        <p className="text-center text-sm text-neutral-600">
          No account? <a href="/signup" className="underline">Sign up</a>
        </p>
      </form>
    </main>
  );
}

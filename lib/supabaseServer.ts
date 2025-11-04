// lib/supabaseServer.ts
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export function supabaseServer() {
  const cookieStore = cookies(); // read-only in RSC
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        async getAll() {
          return (await cookieStore).getAll().map(c => ({ name: c.name, value: c.value }));
        },
        // RSC cannot mutate headers; keep as no-op
        setAll(_cookies) {},
      },
    }
  );
}

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

// Next 16: cookies() must be awaited once, then used synchronously
export async function supabaseServerAction() {
  const store = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return store.getAll().map((c) => ({ name: c.name, value: c.value }));
        },
        setAll(items) {
          for (const { name, value, options } of items) {
            store.set({ name, value, ...options });
          }
        },
      },
    }
  );
}

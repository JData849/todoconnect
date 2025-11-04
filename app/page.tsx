import { redirect } from "next/navigation";
import { supabaseServerAction } from "@/lib/supabaseServerAction";

export default async function Home() {
  const supabase = await supabaseServerAction();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");      // logged-in users → dashboard
  } else {
    redirect("/login");          // guests → login page
  }
}

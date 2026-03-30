"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useStore } from "@/lib/store";
import { useRouter, usePathname } from "next/navigation";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  const { setUser, setProfile, setTodayMeals, setTodayWorkouts, setIsLoading, lang } = useStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function init() {
      setIsLoading(true);

      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) { setIsLoading(false); return; }

        setUser({ id: user.id, email: user.email ?? "" });

        const { data: profile } = await supabase
          .from("user_profiles").select("*").eq("user_id", user.id).single();

        if (profile) {
          setProfile(profile);
        } else if (pathname !== "/profile") {
          router.push("/profile");
        }

        const today = new Date().toISOString().split("T")[0];

        // Load meals (always exists)
        const { data: meals } = await supabase
          .from("meals").select("*").eq("user_id", user.id).eq("logged_at", today).order("created_at", { ascending: true });
        if (meals) setTodayMeals(meals);

        // Load workouts (may not exist if v3 migration not run yet)
        try {
          const { data: workouts } = await supabase
            .from("workouts").select("*").eq("user_id", user.id).eq("logged_at", today).order("created_at", { ascending: true });
          if (workouts) setTodayWorkouts(workouts);
        } catch {
          // workouts table may not exist yet — skip silently
        }
      } catch {
        // Supabase connection failed — skip
      }

      setIsLoading(false);
    }

    init();

    // Auth state listener
    try {
      const supabase = createClient();
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email ?? "" });
        } else {
          setUser(null);
          setProfile(null);
          setTodayMeals([]);
        }
      });
      return () => subscription.unsubscribe();
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Toaster position="top-center" richColors theme="dark" dir={lang === "ar" ? "rtl" : "ltr"} />
      {children}
    </>
  );
}

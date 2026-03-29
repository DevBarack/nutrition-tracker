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
    const supabase = createClient();

    async function init() {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) { setIsLoading(false); return; }

      setUser({ id: user.id, email: user.email ?? "" });

      const { data: profile } = await supabase
        .from("user_profiles").select("*").eq("user_id", user.id).single();

      if (profile) {
        setProfile(profile);
      } else if (pathname !== "/profile") {
        router.push("/profile");
      }

      const today = new Date().toISOString().split("T")[0];

      const [mealsRes, workoutsRes] = await Promise.all([
        supabase.from("meals").select("*").eq("user_id", user.id).eq("logged_at", today).order("created_at", { ascending: true }),
        supabase.from("workouts").select("*").eq("user_id", user.id).eq("logged_at", today).order("created_at", { ascending: true }),
      ]);

      if (mealsRes.data) setTodayMeals(mealsRes.data);
      if (workoutsRes.data) setTodayWorkouts(workoutsRes.data);
      setIsLoading(false);
    }

    init();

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Toaster position="top-center" richColors theme="dark" dir={lang === "ar" ? "rtl" : "ltr"} />
      {children}
    </>
  );
}

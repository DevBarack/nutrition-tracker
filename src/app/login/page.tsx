"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    const supabase = createClient();
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) toast.error(error.message);
      else { toast.success("Account created!"); setIsSignUp(false); }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) toast.error(error.message);
      else { router.push("/"); router.refresh(); }
    }
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      {/* Saudi geometric pattern bg */}
      <div className="saudi-pattern pointer-events-none fixed inset-0 opacity-30" />

      <div className="relative z-10 w-full max-w-sm animate-fade-up">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-[32px] bg-gradient-to-br from-[#c8e972] to-[#10b981] shadow-2xl shadow-[#c8e972]/20">
            <span className="text-4xl">🌿</span>
          </div>
          <h1 className="font-[--font-arabic] text-3xl font-bold tracking-tight">NutriTrack</h1>
          <p className="mt-0.5 text-xs tracking-widest text-[#c8e972]/60">تتبع غذائك</p>
          <p className="mt-2 text-sm text-[#555]">{isSignUp ? "Create your account" : "Welcome back"}</p>
        </div>

        {/* Form */}
        <div className="rounded-3xl bg-[#0a0a0a] p-6 ring-1 ring-white/[0.06]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-[#666]">Email</Label>
              <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
                className="h-12 rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" required />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-[#666]">Password</Label>
              <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" required minLength={6} />
            </div>
            <button type="submit" disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#c8e972] text-sm font-bold text-black shadow-lg shadow-[#c8e972]/20 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "..." : isSignUp ? "Create Account" : "Sign In"}
            </button>
          </form>
        </div>

        <button onClick={() => setIsSignUp(!isSignUp)} className="mt-6 w-full text-center text-sm text-[#555] hover:text-[#888]">
          {isSignUp ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
        </button>

        {/* Saudi tagline */}
        <p className="mt-8 text-center text-[10px] tracking-widest text-[#333]">MADE IN 🇸🇦 SAUDI ARABIA</p>
      </div>
    </div>
  );
}

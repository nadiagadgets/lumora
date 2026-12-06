import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link, useNavigate } from "@tanstack/react-router";
import { Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogoMark } from "@/components/site/Logo";
import { checkAdminAccess } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";

export function AdminLogin() {
  const check = useServerFn(checkAdminAccess);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (creating) {
        const { error: signupError } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } });
        if (signupError) throw new Error("অ্যাকাউন্ট তৈরি করা যায়নি; ইমেইল ও অন্তত ৬ অক্ষরের পাসওয়ার্ড দিন");
        setNotice("ইমেইলে পাঠানো লিংক দিয়ে অ্যাকাউন্ট নিশ্চিত করুন, তারপর এখানে লগইন করুন।");
        setCreating(false);
        setPassword("");
        return;
      }
      const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (loginError) throw new Error("ইমেইল বা পাসওয়ার্ড সঠিক নয়, অথবা অ্যাকাউন্ট নিশ্চিত করা হয়নি");
      await check();
      await navigate({ to: "/admin", replace: true });
    } catch (err) {
      setError(err instanceof Error && !err.message.includes("Unauthorized") ? err.message : "প্রবেশ করা যায়নি, আবার চেষ্টা করুন");
      await supabase.auth.signOut();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ambient px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm animate-fade-up rounded-3xl border border-border/70 bg-card p-8 shadow-card"
      >
        <LogoMark className="size-12 rounded-2xl" />
        <h1 className="mt-6 text-2xl font-bold">{creating ? "অ্যাকাউন্ট তৈরি" : "এডমিন প্রবেশ"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">আপনার এডমিন অ্যাকাউন্ট</p>
        <div className="relative mt-6">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="email" autoComplete="username" required placeholder="ইমেইল" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl pl-10 text-base" aria-label="ইমেইল" />
        </div>
        <div className="relative mt-6">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="password"
            required
            minLength={creating ? 6 : undefined}
            autoComplete={creating ? "new-password" : "current-password"}
            placeholder="পাসওয়ার্ড"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 rounded-xl pl-10 text-base"
            aria-label="পাসওয়ার্ড"
          />
        </div>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="mt-3 text-sm text-success">{notice}</p>}
        <Button type="submit" variant="brand" size="xl" className="mt-5 w-full" disabled={busy || !password || !email}>
          {busy ? "অপেক্ষা করুন…" : creating ? "অ্যাকাউন্ট তৈরি করুন" : "প্রবেশ করুন"}
        </Button>
        <Button type="button" variant="ghost" className="mt-3 w-full" disabled={busy} onClick={() => { setCreating(!creating); setError(null); setNotice(null); }}>
          {creating ? "লগইনে ফিরুন" : "অ্যাকাউন্ট তৈরি করুন"}
        </Button>
        <Button asChild variant="ghost" className="mt-3 w-full"><Link to="/">সাইটে ফিরুন</Link></Button>
      </form>
    </div>
  );
}

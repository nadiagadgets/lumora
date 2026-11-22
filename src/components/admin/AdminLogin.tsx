import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogoMark } from "@/components/site/Logo";
import { checkAdminPassword } from "@/lib/admin.functions";

export function AdminLogin({ onSuccess }: { onSuccess: (password: string) => void }) {
  const check = useServerFn(checkAdminPassword);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await check({ data: { password } });
      onSuccess(password);
    } catch {
      setError("ভুল পাসওয়ার্ড, আবার চেষ্টা করুন");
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
        <h1 className="mt-6 text-2xl font-bold">এডমিন প্রবেশ</h1>
        <p className="mt-1 text-sm text-muted-foreground">চালিয়ে যেতে পাসওয়ার্ড দিন।</p>
        <div className="relative mt-6">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="password"
            inputMode="numeric"
            autoFocus
            autoComplete="current-password"
            placeholder="পাসওয়ার্ড"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 rounded-xl pl-10 text-base"
            aria-label="পাসওয়ার্ড"
          />
        </div>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        <Button type="submit" variant="brand" size="xl" className="mt-5 w-full" disabled={busy || !password}>
          {busy ? "যাচাই হচ্ছে…" : "প্রবেশ করুন"}
        </Button>
      </form>
    </div>
  );
}

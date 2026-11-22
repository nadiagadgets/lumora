import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AddVideoForm } from "@/components/admin/AddVideoForm";
import { AdminVideoList } from "@/components/admin/AdminVideoList";
import { SITE_NAME } from "@/lib/site";

const STORAGE_KEY = "drishyo-admin-pass";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: `এডমিন — ${SITE_NAME}` },
      { name: "description", content: `${SITE_NAME} এর ভিডিও পরিচালনা` },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: `এডমিন — ${SITE_NAME}` },
      { property: "og:description", content: `${SITE_NAME} এর ভিডিও পরিচালনা` },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [password, setPassword] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPassword(sessionStorage.getItem(STORAGE_KEY));
    setReady(true);
  }, []);

  const signIn = (p: string) => {
    sessionStorage.setItem(STORAGE_KEY, p);
    setPassword(p);
  };
  const signOut = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setPassword(null);
  };

  if (!ready) return null;
  if (!password) return <AdminLogin onSuccess={signIn} />;

  return (
    <div className="min-h-screen bg-ambient">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">এডমিন</span>
          </div>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link to="/">সাইট দেখুন</Link>
            </Button>
            <Button variant="ghost" size="icon" onClick={signOut} aria-label="বের হন">
              <LogOut />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
        <AddVideoForm password={password} onUnauthorized={signOut} />
        <AdminVideoList password={password} onUnauthorized={signOut} />
      </main>
    </div>
  );
}

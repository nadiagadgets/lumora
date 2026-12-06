import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { AddVideoForm } from "@/components/admin/AddVideoForm";
import { AdminVideoList } from "@/components/admin/AdminVideoList";
import { AdminProfile } from "@/components/admin/AdminProfile";
import { checkAdminAccess, getAdminProfile } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { SITE_NAME } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [
    { title: `এডমিন — ${SITE_NAME}` },
    { name: "description", content: `${SITE_NAME} এর ভিডিও ও ব্যক্তিগত তথ্য পরিচালনা` },
    { property: "og:title", content: `এডমিন — ${SITE_NAME}` },
    { property: "og:description", content: `${SITE_NAME} এর ভিডিও ও ব্যক্তিগত তথ্য পরিচালনা` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  loader: async () => {
    await checkAdminAccess();
    return { profile: await getAdminProfile() };
  },
  errorComponent: () => <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center"><h1 className="text-xl font-bold">এডমিন অনুমতি যাচাই করা যায়নি</h1><Button asChild variant="brand"><Link to="/auth">লগইনে ফিরুন</Link></Button></div>,
  component: AdminPage,
});

function AdminPage() {
  const { profile } = Route.useLoaderData();
  const { queryClient } = Route.useRouteContext();
  const navigate = useNavigate();
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };
  return (
    <div className="min-h-screen bg-ambient">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3"><Logo /><span className="text-xs font-semibold text-primary">এডমিন</span></div>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm"><Link to="/">সাইট দেখুন</Link></Button>
            <Button variant="ghost" size="icon" onClick={signOut} aria-label="বের হন"><LogOut /></Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
        <AdminProfile profile={profile} />
        <AddVideoForm onUnauthorized={() => void signOut()} />
        <AdminVideoList onUnauthorized={() => void signOut()} />
      </main>
    </div>
  );
}
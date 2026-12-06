import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveAdminProfile } from "@/lib/admin.functions";

export function AdminProfile({ profile }: { profile: { display_name: string; avatar_url: string } }) {
  const save = useServerFn(saveAdminProfile);
  const [name, setName] = useState(profile.display_name);
  const [avatar, setAvatar] = useState(profile.avatar_url);
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4 border-b border-border pb-6" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      try { await save({ data: { display_name: name, avatar_url: avatar } }); toast.success("ব্যক্তিগত তথ্য সংরক্ষণ হয়েছে"); }
      catch (err) { toast.error(err instanceof Error ? err.message : "সংরক্ষণ করা যায়নি"); }
      finally { setBusy(false); }
    }}>
      <h2 className="flex items-center gap-2 text-lg font-bold"><UserRound className="size-5" /> ব্যক্তিগত তথ্য</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="admin-name">নাম</Label><Input id="admin-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="admin-avatar">ছবির লিংক</Label><Input id="admin-avatar" type="url" value={avatar} maxLength={2000} onChange={(e) => setAvatar(e.target.value)} /></div>
      </div>
      <Button type="submit" variant="secondary" disabled={busy}><Save /> {busy ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}</Button>
    </form>
  );
}
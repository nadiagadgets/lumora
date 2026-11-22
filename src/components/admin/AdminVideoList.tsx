import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { VideoThumb } from "@/components/site/VideoThumb";
import { formatVideoDate } from "@/components/site/VideoCard";
import { SOURCE_LABELS, type VideoSourceType } from "@/lib/video-source";
import { videosQuery } from "@/lib/video-queries";
import { deleteVideo } from "@/lib/admin.functions";
import type { VideoDTO } from "@/lib/videos.functions";
import { toBnDigits } from "@/lib/site";

export function AdminVideoList({ password, onUnauthorized }: { password: string; onUnauthorized: () => void }) {
  const { data: videos = [], isLoading } = useQuery(videosQuery());
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteVideo);
  const [pending, setPending] = useState<VideoDTO | null>(null);

  const confirmDelete = async () => {
    if (!pending) return;
    try {
      await remove({ data: { password, id: pending.id } });
      toast.success("ভিডিও মুছে ফেলা হয়েছে");
      await queryClient.invalidateQueries({ queryKey: ["videos"] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "মুছে ফেলা যায়নি";
      if (msg.includes("ভুল পাসওয়ার্ড")) onUnauthorized();
      toast.error(msg);
    } finally {
      setPending(null);
    }
  };

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-card sm:p-7">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">সব ভিডিও</h2>
        <span className="text-sm text-muted-foreground">{toBnDigits(videos.length)} টি</span>
      </div>

      {isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">লোড হচ্ছে…</p>
      ) : videos.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          এখনও কোনো ভিডিও নেই। উপরে লিংক দিয়ে প্রথম ভিডিওটি যোগ করুন।
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-border/70">
          {videos.map((v) => (
            <li key={v.id} className="flex items-center gap-3 py-3">
              <VideoThumb video={v} className="w-28 shrink-0 rounded-lg sm:w-36" />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold">{v.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {SOURCE_LABELS[v.source_type as VideoSourceType] ?? v.source_type} ·{" "}
                  {formatVideoDate(v.created_at)}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button asChild variant="ghost" size="icon" aria-label="দেখুন">
                  <Link to="/watch/$id" params={{ id: v.id }}>
                    <ExternalLink />
                  </Link>
                </Button>
                <Button variant="ghost" size="icon" aria-label="মুছুন" onClick={() => setPending(v)}>
                  <Trash2 className="text-destructive" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ভিডিওটি মুছে ফেলবেন?</AlertDialogTitle>
            <AlertDialogDescription>"{pending?.title}" সাইট থেকে সরিয়ে ফেলা হবে।</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className={buttonVariants({ variant: "destructive" })}>
              মুছে ফেলুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

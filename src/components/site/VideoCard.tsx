import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { Play } from "lucide-react";
import type { VideoDTO } from "@/lib/videos.functions";
import { VideoThumb } from "./VideoThumb";
import { toBnDigits } from "@/lib/site";

export function formatVideoDate(iso: string) {
  return toBnDigits(format(new Date(iso), "d MMMM yyyy", { locale: bn }));
}

export function VideoCard({ video }: { video: VideoDTO }) {
  return (
    <Link to="/watch/$id" params={{ id: video.id }} className="group block animate-fade-up">
      <div className="relative overflow-hidden rounded-2xl shadow-card ring-1 ring-border/60 transition duration-300 group-hover:ring-primary/60">
        <VideoThumb video={video} className="transition-transform duration-500 group-hover:scale-[1.04]" />
        <div className="absolute inset-0 flex items-center justify-center bg-background/0 transition-colors duration-300 group-hover:bg-background/30">
          <span className="flex size-12 scale-90 items-center justify-center rounded-full bg-brand text-primary-foreground opacity-0 shadow-glow transition duration-300 group-hover:scale-100 group-hover:opacity-100">
            <Play className="ml-0.5 size-5 fill-current" />
          </span>
        </div>
      </div>
      <h3 className="mt-3 line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
        {video.title}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground" suppressHydrationWarning>
        {formatVideoDate(video.created_at)}
      </p>
    </Link>
  );
}

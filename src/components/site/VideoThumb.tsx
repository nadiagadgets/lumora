import { useState } from "react";
import { cn } from "@/lib/utils";
import type { VideoDTO } from "@/lib/videos.functions";
import { LogoMark } from "./Logo";

type ThumbSource = Pick<VideoDTO, "title" | "thumbnail_url" | "source_type" | "video_url">;

export function VideoThumb({ video, className, eager }: { video: ThumbSource; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const showImage = !!video.thumbnail_url && !failed;
  const showFrame = !showImage && video.source_type === "direct";

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden bg-muted", className)}>
      {showImage ? (
        <img
          src={video.thumbnail_url ?? undefined}
          alt={video.title}
          loading={eager ? "eager" : "lazy"}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : showFrame ? (
        <video
          src={`${video.video_url}#t=1.5`}
          preload="metadata"
          muted
          playsInline
          aria-label={video.title}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-ambient">
          <LogoMark className="size-12 opacity-60" />
        </div>
      )}
    </div>
  );
}

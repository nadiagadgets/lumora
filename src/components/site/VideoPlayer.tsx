import { getEmbedUrl } from "@/lib/video-source";
import type { VideoDTO } from "@/lib/videos.functions";

export function VideoPlayer({ video }: { video: VideoDTO }) {
  const embed = getEmbedUrl(video.source_type, video.embed_id);
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-muted sm:rounded-2xl sm:shadow-card sm:ring-1 sm:ring-border/60">
      {embed ? (
        <iframe
          key={video.id}
          src={embed}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <video
          key={video.id}
          src={video.video_url}
          poster={video.thumbnail_url ?? undefined}
          controls
          autoPlay
          playsInline
          className="absolute inset-0 size-full bg-background object-contain"
        />
      )}
    </div>
  );
}

import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { VideoPlayer } from "@/components/site/VideoPlayer";
import { VideoCard, formatVideoDate } from "@/components/site/VideoCard";
import { videoQuery, videosQuery } from "@/lib/video-queries";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const Route = createFileRoute("/watch/$id")({
  loader: async ({ context, params }) => {
    const video = await context.queryClient.ensureQueryData(videoQuery(params.id));
    if (!video) throw notFound();
    await context.queryClient.ensureQueryData(videosQuery());
    const image = video.thumbnail_url?.startsWith("https://") ? video.thumbnail_url : null;
    return { title: video.title, description: video.description, image };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} — ${SITE_NAME}` : SITE_NAME;
    const description = loaderData?.description || SITE_DESCRIPTION;
    const meta = [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "video.other" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (loaderData?.image) {
      meta.push({ property: "og:image", content: loaderData.image });
      meta.push({ name: "twitter:image", content: loaderData.image });
    }
    return { meta };
  },
  component: WatchPage,
  errorComponent: WatchError,
  notFoundComponent: WatchNotFound,
});

function WatchError() {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-lg font-semibold">ভিডিওটি লোড করা যায়নি</p>
      <Button variant="brand" onClick={() => router.invalidate()}>
        আবার চেষ্টা করুন
      </Button>
    </div>
  );
}

function WatchNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-lg font-semibold">এই ভিডিওটি পাওয়া যায়নি</p>
      <Button asChild variant="brand">
        <Link to="/">সব ভিডিও দেখুন</Link>
      </Button>
    </div>
  );
}

function WatchPage() {
  const { id } = Route.useParams();
  const { data: video } = useSuspenseQuery(videoQuery(id));
  const { data: all } = useSuspenseQuery(videosQuery());
  if (!video) return <WatchNotFound />;
  const more = all.filter((v) => v.id !== video.id).slice(0, 12);

  return (
    <div className="min-h-screen bg-ambient">
      <SiteHeader />
      <main className="mx-auto max-w-7xl sm:px-6 sm:pt-6">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
          <div>
            <VideoPlayer video={video} />
            <div className="px-4 pt-5 sm:px-0">
              <h1 className="text-xl font-bold leading-snug sm:text-2xl">{video.title}</h1>
              <p className="mt-2 text-sm text-muted-foreground" suppressHydrationWarning>
                {formatVideoDate(video.created_at)}
              </p>
              {video.description && (
                <p className="mt-4 whitespace-pre-line rounded-2xl bg-card p-4 text-sm leading-relaxed text-card-foreground ring-1 ring-border/60">
                  {video.description}
                </p>
              )}
              <Button asChild variant="ghost" className="mt-4 -ml-3 text-muted-foreground">
                <Link to="/">
                  <ArrowLeft /> সব ভিডিও
                </Link>
              </Button>
            </div>
          </div>

          {more.length > 0 && (
            <aside className="mt-8 px-4 sm:px-0 lg:mt-0">
              <h2 className="mb-4 text-lg font-bold">আরও ভিডিও</h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1">
                {more.map((v) => (
                  <VideoCard key={v.id} video={v} />
                ))}
              </div>
            </aside>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

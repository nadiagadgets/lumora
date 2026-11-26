import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { VideoCard, formatVideoDate } from "@/components/site/VideoCard";
import { VideoThumb } from "@/components/site/VideoThumb";
import { EmptyState } from "@/components/site/EmptyState";
import { videosQuery } from "@/lib/video-queries";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, toBnDigits } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${SITE_NAME} — ${SITE_TAGLINE}` },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:title", content: `${SITE_NAME} — ${SITE_TAGLINE}` },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(videosQuery()),
  component: HomePage,
  errorComponent: HomeError,
  notFoundComponent: () => <EmptyState />,
});

function HomeError() {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-lg font-semibold">ভিডিও লোড করা যায়নি</p>
      <Button variant="brand" onClick={() => router.invalidate()}>
        আবার চেষ্টা করুন
      </Button>
    </div>
  );
}

function HomePage() {
  const { data: videos } = useSuspenseQuery(videosQuery());
  const [featured, ...rest] = videos;

  return (
    <div className="min-h-screen bg-ambient">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 sm:px-6">
        {!featured ? (
          <EmptyState />
        ) : (
          <>
            <section className="pt-5 sm:pt-8">
              <Link
                to="/watch/$id"
                params={{ id: featured.id }}
                className="group relative block animate-fade-up overflow-hidden rounded-3xl bg-card shadow-card ring-1 ring-border/60"
              >
                <div className="relative overflow-hidden">
                  <VideoThumb
                    video={featured}
                    eager
                    className="transition-transform duration-700 group-hover:scale-[1.03] sm:aspect-[21/9]"
                  />
                  <div className="absolute inset-0 hidden bg-scrim sm:block" />
                </div>
                <div className="p-5 sm:absolute sm:inset-x-0 sm:bottom-0 sm:p-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-xs font-bold text-primary-foreground">
                    নতুন
                  </span>
                  <h1 className="mt-3 line-clamp-3 max-w-3xl text-2xl font-extrabold leading-tight sm:text-4xl">
                    {featured.title}
                  </h1>
                  {featured.description && (
                    <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                      {featured.description}
                    </p>
                  )}
                  <div className="mt-5 flex items-center gap-4">
                    <span className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-primary-foreground shadow-glow transition group-hover:brightness-110">
                      <Play className="size-4 fill-current" /> এখনই দেখুন
                    </span>
                    <span className="text-xs text-muted-foreground" suppressHydrationWarning>
                      {formatVideoDate(featured.created_at)}
                    </span>
                  </div>
                </div>
              </Link>
            </section>

            {rest.length > 0 && (
              <section className="mt-10 sm:mt-14">
                <div className="mb-5 flex items-baseline justify-between">
                  <h2 className="text-xl font-bold sm:text-2xl">সব ভিডিও</h2>
                  <span className="text-sm text-muted-foreground">{toBnDigits(videos.length)} টি ভিডিও</span>
                </div>
                <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {rest.map((v) => (
                    <VideoCard key={v.id} video={v} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

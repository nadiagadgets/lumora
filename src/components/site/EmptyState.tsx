import { LogoMark } from "./Logo";

export function EmptyState() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
      <LogoMark className="size-16 rounded-2xl" />
      <h2 className="mt-6 text-xl font-bold">শীঘ্রই আসছে নতুন ভিডিও</h2>
      <p className="mt-2 text-sm text-muted-foreground">এখনও কোনো ভিডিও যোগ করা হয়নি। একটু পরে আবার দেখুন।</p>
    </div>
  );
}

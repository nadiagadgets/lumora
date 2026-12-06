import { LogoMark } from "./Logo";
import { SITE_NAME, toBnDigits } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LogoMark className="size-6 rounded-lg shadow-none" />
          <span>{SITE_NAME} · সব অধিকার সংরক্ষিত</span>
        </div>
        <span className="text-sm text-muted-foreground/70">
          © {toBnDigits(2026)}
        </span>
      </div>
    </footer>
  );
}

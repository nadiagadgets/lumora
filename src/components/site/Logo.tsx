import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { SITE_NAME } from "@/lib/site";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-primary-foreground shadow-glow",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="ml-0.5 size-[55%]" fill="currentColor">
        <path d="M8 5.6v12.8a1 1 0 0 0 1.53.85l10.1-6.4a1 1 0 0 0 0-1.7L9.53 4.75A1 1 0 0 0 8 5.6z" />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label={SITE_NAME}>
      <LogoMark className="transition-transform duration-300 group-hover:scale-105" />
      <span className="text-2xl font-extrabold leading-none tracking-tight text-brand">{SITE_NAME}</span>
    </Link>
  );
}

import { useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LogoMark } from "./Logo";
import { SITE_NAME, toBnDigits } from "@/lib/site";
import { initialTapState, registerTap } from "@/lib/secret-tap";

export function SiteFooter() {
  const navigate = useNavigate();
  const tapState = useRef(initialTapState);

  const onCornerTap = () => {
    const next = registerTap(tapState.current, Date.now());
    tapState.current = next;
    if (next.unlocked) void navigate({ to: "/admin" });
  };

  return (
    <footer className="mt-16 border-t border-border/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LogoMark className="size-6 rounded-lg shadow-none" />
          <span>{SITE_NAME} · সব অধিকার সংরক্ষিত</span>
        </div>
        {/* Admin entrance: 7 quick taps on this corner. */}
        <button
          type="button"
          onClick={onCornerTap}
          tabIndex={-1}
          className="-m-3 cursor-default select-none p-3 text-sm text-muted-foreground/70 [-webkit-tap-highlight-color:transparent]"
        >
          © {toBnDigits(2026)}
        </button>
      </div>
    </footer>
  );
}

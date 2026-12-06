import { cn, formatCompact } from "@/lib/format";

export function LiveBadge({ viewers, className, size = "md" }: { viewers?: number | null; className?: string; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-live font-mono font-bold uppercase tracking-[0.14em] text-white shadow-[0_6px_20px_-6px_rgb(255_51_82/0.8)]",
        size === "sm" ? "px-2 py-0.5 text-[0.58rem]" : "px-2.5 py-1 text-[0.64rem]",
        className,
      )}
    >
      <span className="relative flex size-1.5" aria-hidden>
        <span className="absolute inset-0 animate-ping rounded-full bg-white/80" />
        <span className="relative size-1.5 rounded-full bg-white" />
      </span>
      Live
      {viewers ? <span className="font-medium tracking-normal opacity-90">· {formatCompact(viewers)}</span> : null}
    </span>
  );
}

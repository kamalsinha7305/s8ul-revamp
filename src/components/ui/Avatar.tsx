import Image from "next/image";
import { cn } from "@/lib/format";

/** Creator avatar with an optional pulsing live ring. YouTube avatars are already sized, so they skip optimization. */
export function Avatar({
  src,
  name,
  size = 48,
  live = false,
  className,
  priority = false,
}: {
  src: string | null;
  name: string;
  size?: number;
  live?: boolean;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center rounded-full p-[2px]",
        live ? "animate-live bg-live" : "bg-[conic-gradient(from_200deg,var(--color-neon),rgb(var(--fg)/0.12),var(--color-soul),rgb(var(--fg)/0.12),var(--color-neon))]",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          width={size}
          height={size}
          unoptimized
          preload={priority}
          className="size-full rounded-full bg-panel object-cover ring-2 ring-ink"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className="grid size-full place-items-center rounded-full bg-panel font-display text-lg font-bold text-neon ring-2 ring-ink">
          {name.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

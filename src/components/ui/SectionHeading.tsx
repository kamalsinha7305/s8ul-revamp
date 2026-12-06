import { Mark } from "@/components/sketch/Doodles";
import { cn } from "@/lib/format";

/**
 * "02 — Kicker" over a big sentence-case title. `mark` names the part of the title that gets the
 * hand-drawn underline (it must appear in `title`).
 */
export function SectionHeading({
  code,
  kicker,
  title,
  mark,
  subtitle,
  action,
  className,
  as = "h2",
}: {
  code?: string;
  kicker: string;
  title: string;
  mark?: string;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  const Tag = as;
  const i = mark ? title.indexOf(mark) : -1;
  const content =
    mark && i >= 0 ? (
      <>
        {title.slice(0, i)}
        <Mark>{mark}</Mark>
        {title.slice(i + mark.length)}
      </>
    ) : (
      title
    );

  return (
    <div className={cn("mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-3xl">
        <p className="kicker">
          {code ? <span className="kicker-num">{code}</span> : null}
          <span className="kicker-rule" aria-hidden />
          {kicker}
        </p>
        <Tag
          className={cn(
            "mt-4 font-display font-extrabold leading-[0.95] tracking-[-0.035em] text-chalk",
            as === "h1" ? "text-[clamp(2.9rem,7vw,6rem)]" : "text-[clamp(2.3rem,5vw,4.3rem)]",
          )}
        >
          {content}
        </Tag>
        {subtitle ? <div className="mt-5 max-w-2xl text-base leading-relaxed text-text/70 md:text-lg">{subtitle}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

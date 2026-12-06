import type { Metadata } from "next";
import { getShop } from "@/lib/shop";
import { formatDate, formatINR } from "@/lib/format";
import { STORE_URL } from "@/data/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductShowcase } from "@/components/merch/ProductShowcase";
import { Reveal, RevealGroup, RevealItem } from "@/components/fx/Reveal";
import { SketchFrame } from "@/components/sketch/SketchFrame";

export const metadata: Metadata = {
  title: "Merch",
  description: "The iQOO SouL 2026 jersey and limited drops, with live prices and stock from the official S8UL store (s8ul.club).",
};

const ICON = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const PERKS = [
  {
    title: "Free shipping",
    body: "Delivered to your doorstep",
    icon: (
      <svg viewBox="0 0 32 24" className="h-6 w-8 animate-[nudge-x_1.4s_ease-in-out_infinite]" {...ICON} aria-hidden>
        <path d="M2 5h17v12H2zM19 9h6l4 4v4h-10" />
        <circle cx="8" cy="19" r="2.4" fill="var(--color-ink)" />
        <circle cx="24" cy="19" r="2.4" fill="var(--color-ink)" />
      </svg>
    ),
  },
  {
    title: "Secured payments",
    body: "Checkout on the official store",
    icon: (
      <svg viewBox="0 0 24 24" className="size-6 animate-[wiggle_2.4s_ease-in-out_infinite]" {...ICON} aria-hidden>
        <rect x="4" y="11" width="16" height="10" rx="2.5" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" />
      </svg>
    ),
  },
  {
    title: "Customer support",
    body: "Handled by the S8UL store team",
    icon: (
      <svg viewBox="0 0 24 24" className="size-6 animate-float" {...ICON} aria-hidden>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <rect x="3" y="13" width="4" height="6" rx="1.5" />
        <rect x="17" y="13" width="4" height="6" rx="1.5" />
        <path d="M19 19c0 1.5-2 2.5-5 2.5" />
      </svg>
    ),
  },
];

export default async function MerchPage() {
  const shop = await getShop();
  const cheapest = Math.min(...shop.products.map((p) => p.minPrice));

  return (
    <>
      <section className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
        <PageHeader
          code="06"
          kicker="The armory"
          title="Wear the colours."
          mark="colours."
          art="merch"
          subtitle={
            <>
              Official kit from <b className="text-text">s8ul.club</b>, starting at {formatINR(cheapest)}. Prices and stock come straight from the
              store, and checkout happens there.
            </>
          }
          action={
            <a href={STORE_URL} target="_blank" rel="noreferrer" className="btn btn-ghost">
              Visit s8ul.club ↗
            </a>
          }
        />
        <RevealGroup className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {PERKS.map((p, i) => (
            <RevealItem key={p.title}>
              <div className={`card relative flex h-full items-center gap-4 p-5 ${i === 1 ? "rotate-[0.5deg]" : "-rotate-[0.5deg]"}`}>
                <SketchFrame radius={20} seed={p.title} className="text-chalk/15" />
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-neon/10 text-neon">{p.icon}</span>
                <span>
                  <span className="block font-display font-bold tracking-tight text-chalk">{p.title}</span>
                  <span className="text-sm text-mute">{p.body}</span>
                </span>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <div className="mx-auto mt-24 max-w-[1400px] space-y-36 px-4 sm:px-6">
        {shop.products.map((p, i) => (
          <Reveal key={p.id}>
            <ProductShowcase product={p} reverse={i % 2 === 1} />
          </Reveal>
        ))}
      </div>

      <section className="mx-auto mt-24 max-w-[1400px] px-4 sm:px-6">
        <p className="border-t border-dashed border-chalk/10 pt-6 text-xs text-mute">
          {shop.source === "live"
            ? "Live data from s8ul.club · refreshed every 15 minutes."
            : `Showing saved store data from ${formatDate(shop.fetchedAt)}. Check s8ul.club for current stock.`}{" "}
          Size charts are on each product page.
        </p>
      </section>
    </>
  );
}

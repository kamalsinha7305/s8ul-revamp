"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { TiltCard } from "@/components/fx/TiltCard";
import { fireConfetti } from "@/components/fx/Confetti";
import { useGame } from "@/components/providers/GameProvider";
import { Note } from "@/components/sketch/Doodles";
import { Segmented } from "@/components/ui/Controls";
import { cn, formatINR } from "@/lib/format";
import type { Product } from "@/lib/types";

/**
 * A product screen: 3D flip between front and back images, size picker with live stock,
 * and a Buy button that opens the product on s8ul.club with the chosen size preselected.
 */
export function ProductShowcase({ product, reverse = false }: { product: Product; reverse?: boolean }) {
  const firstAvailable = product.variants.find((v) => v.available) ?? product.variants[0];
  const [variantId, setVariantId] = useState<number | null>(null);
  const [side, setSide] = useState(0);
  const [buying, setBuying] = useState(false);
  const { unlock } = useGame();

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const price = variant?.price ?? firstAvailable?.price ?? product.minPrice;
  const buyUrl = variant ? `${product.url}?variant=${variant.id}` : product.url;
  const front = product.images[0];
  const back = product.images[1];
  const stockLeft = product.variants.filter((v) => v.available).length;

  const buy = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (buying) return;
    setBuying(true);
    fireConfetti({ x: e.clientX, y: e.clientY, count: 60, spread: 50 });
    // Short "loading" beat, then hand off to the official store.
    window.setTimeout(() => {
      window.open(buyUrl, "_blank", "noopener,noreferrer");
      setBuying(false);
    }, 650);
  };

  return (
    <article className={cn("grid items-center gap-12 lg:grid-cols-2 lg:gap-16", reverse && "lg:[&>*:first-child]:order-2")}>
      {/* Gallery */}
      <div className="relative">
        <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgb(74_134_255/0.3),transparent_65%)] blur-3xl" aria-hidden />
        {/* The tape holds the card itself, so it stays on the card corners, clear of the Front/Back controls */}
        <div className="relative">
          <span className="tape -top-3 left-12 -rotate-6" aria-hidden />
          <span className="tape -bottom-3 right-14 rotate-[7deg]" aria-hidden />
          <TiltCard className="card-solid !rounded-[2rem] bg-[radial-gradient(circle_at_50%_35%,#1b2433,#0b0e14_72%)] light:bg-[radial-gradient(circle_at_50%_35%,#ffffff,#e6e1d4_72%)]">
            <div className="relative aspect-square [perspective:1400px]">
              <motion.div
                className="relative size-full [transform-style:preserve-3d]"
                animate={{ rotateY: side * 180 }}
                transition={{ type: "spring", stiffness: 90, damping: 16 }}
              >
                {[front, back].map((img, i) =>
                  img ? (
                    <div key={img.src} className="absolute inset-0 grid place-items-center p-8 [backface-visibility:hidden]" style={{ transform: i ? "rotateY(180deg)" : undefined }}>
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(min-width: 1024px) 45vw, 90vw"
                        className="object-contain p-6 drop-shadow-[0_30px_40px_var(--shade-soft)]"
                      />
                    </div>
                  ) : null,
                )}
              </motion.div>
              <div className="hand absolute left-6 top-5 text-xl text-mute">{side ? "rear view" : "front view"}</div>
              {product.limited ? (
                <div className="absolute right-5 top-5 rotate-6 rounded-full bg-flame px-2.5 py-1 font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] text-night">
                  Limited
                </div>
              ) : null}
            </div>
          </TiltCard>
        </div>
        {back ? (
          <div className="mt-5 flex items-center justify-center gap-2">
            <Segmented
              id={`side-${product.id}`}
              label="View"
              value={side ? "back" : "front"}
              onChange={(v) => setSide(v === "back" ? 1 : 0)}
              options={[
                { value: "front", label: "Front" },
                { value: "back", label: "Back" },
              ]}
            />
            <button type="button" onClick={() => setSide((s) => (s ? 0 : 1))} className="chip">
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 11a8 8 0 0 1 14-4.9M20 4v5h-5M20 13a8 8 0 0 1-14 4.9M4 20v-5h5" />
              </svg>
              Flip
            </button>
          </div>
        ) : null}
      </div>

      {/* Loadout panel */}
      <div>
        <p className="kicker">
          <span className="kicker-num">{product.limited ? "Limited drop" : "Official kit"}</span>
          <span className="kicker-rule" aria-hidden />
          s8ul.club
        </p>
        <h3 className="mt-4 font-display text-[clamp(2.6rem,5vw,4.2rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-chalk">{product.title}</h3>
        {product.subtitle ? <p className="hand mt-3 text-3xl text-soul">{product.subtitle}</p> : null}

        <div className="mt-7 flex items-end gap-4">
          <AnimatePresence mode="popLayout">
            <motion.span
              key={price}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              className="font-display text-5xl font-extrabold tracking-tight text-neon"
            >
              {formatINR(price)}
            </motion.span>
          </AnimatePresence>
          <span className="pb-2 text-sm text-mute">Tax included · Free shipping</span>
        </div>

        <div className="relative mt-7">
          <div className="flex items-center justify-between">
            <p className="label relative">
              Select size
              {/* Hangs off the label and points down at the sizes; it takes no space, so nothing moves when it goes */}
              {!variant ? (
                <Note className="absolute bottom-0 left-full ml-1 hidden flex-row-reverse text-2xl normal-case tracking-normal sm:inline-flex" rotate={-4} arrow="down" arrowClassName="h-8 w-6 -mb-3" delay={0.5}>
                  pick one!
                </Note>
              ) : null}
            </p>
            <p className="font-mono text-xs text-mute">
              {stockLeft}/{product.variants.length} sizes in stock
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
            {product.variants.map((v) => {
              const selected = v.id === variantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!v.available}
                  onClick={() => {
                    setVariantId(v.id);
                    unlock("fitting-room");
                  }}
                  className={cn(
                    "relative min-w-14 rounded-xl px-3 py-2.5 font-display text-sm font-bold transition-all",
                    selected
                      ? "-translate-y-0.5 bg-volt text-night shadow-[0_10px_24px_-10px_var(--color-volt)]"
                      : v.available
                        ? "bg-chalk/[0.05] text-text shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.12)] hover:-translate-y-0.5 hover:bg-chalk/10"
                        : "cursor-not-allowed bg-chalk/[0.02] text-mute/50",
                  )}
                  title={v.available ? `${v.size} · ${formatINR(v.price)}` : `${v.size} · sold out`}
                >
                  {v.size}
                  {!v.available ? (
                    <svg viewBox="0 0 60 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-1 size-[calc(100%-0.5rem)] text-live/70" aria-hidden>
                      <path d="M6 32 C 20 24, 36 16, 54 7" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" />
                    </svg>
                  ) : null}
                  <span className="sr-only">{v.available ? "" : " (sold out)"}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 min-h-5 text-xs text-mute">
            {variant ? (
              <>
                Size <b className="text-text">{variant.size}</b> selected. It will be ready to buy on s8ul.club.
              </>
            ) : (
              "Pick a size, or choose it on the store."
            )}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <a href={buyUrl} onClick={buy} className="btn btn-primary min-w-56 justify-center" aria-busy={buying}>
            {buying ? (
              <span className="flex items-center gap-2">
                <span className="h-1 w-16 overflow-hidden rounded-full bg-night/25">
                  <span className="boot-bar block h-full bg-night" style={{ animationDuration: "0.6s" }} />
                </span>
                Equipping…
              </span>
            ) : (
              <>Buy on s8ul.club ↗</>
            )}
          </a>
        </div>

        <div className="mt-9 space-y-3 border-t border-dashed border-chalk/10 pt-6 leading-relaxed text-text/60">
          {product.description.slice(0, 2).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        {product.stars.length ? (
          <div className="mt-7">
            <p className="hand mb-3 text-2xl text-gold">five stars above the crest</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {product.stars.map((s, i) => (
                <motion.li
                  key={s}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-2.5 text-sm text-text/85"
                >
                  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-gold drop-shadow-[0_0_8px_rgb(255_200_69/0.6)]" fill="currentColor" aria-hidden>
                    <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
                  </svg>
                  {s}
                </motion.li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </article>
  );
}

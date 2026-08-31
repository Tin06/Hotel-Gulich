import Image from "next/image";
import { HERO } from "@/lib/content";
import type { Key, Lang } from "@/lib/i18n";
import { makeT } from "@/lib/i18n";
import { btn, cx, wrap } from "@/lib/ui";

export function Hero({ lang }: { lang: Lang }) {
  const t = makeT(lang);
  const lines: Key[] = ["hero.l1", "hero.l2"];

  return (
    <section data-t="hero" className="relative isolate flex min-h-dvh items-end overflow-hidden">
      <div className="absolute inset-0 -z-2 overflow-hidden">
        <div className="hero-zoom size-full">
          <Image
            src={HERO.src}
            alt={t(HERO.altKey)}
            priority
            fetchPriority="high"
            sizes="100vw"
            placeholder="blur"
            className="hero-pan size-full scale-[1.06] object-cover"
          />
        </div>
      </div>

      {/* The sunset is bright, so the scrim carries most of the contrast work.
          Measured against the real composited pixels, not estimated. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-1 bg-[linear-gradient(180deg,rgb(var(--scrim)/0.62)_0%,rgb(var(--scrim)/0.2)_30%,rgb(var(--scrim)/0.46)_56%,rgb(var(--scrim)/0.8)_78%,rgb(var(--scrim)/0.94)_100%)]"
      />

      <div className={cx(wrap, "pt-[calc(4rem+3.5rem)] pb-24 tablet:pt-[calc(4rem+5rem)] tablet:pb-28 laptop:pb-32")}>
        <h1 className="max-w-full font-serif text-[2rem] leading-[1.04] tracking-[-0.02em] text-[#F4F2EA] [text-shadow:0_2px_30px_rgb(var(--scrim)/0.55)] tablet:text-[3.4rem] laptop:text-[4.2rem] monitor:text-[5.1rem]">
          {lines.map((k) => (
            <span key={k} className="hero-line block overflow-hidden">
              <span>{t(k)}</span>
            </span>
          ))}
        </h1>

        <div data-t="hero-cta" className="hero-fade mt-8 flex flex-wrap gap-3 tablet:mt-9">
          <a href="#book" className={cx(btn.gold, btn.sizeLg, "max-tablet:flex-1")}>
            {t("cta.book")}
          </a>
          <a href="#rooms" className={cx(btn.onPhoto, btn.sizeLg, "max-tablet:flex-1")}>
            {t("cta.rooms")}
          </a>
        </div>
      </div>

      {/* half way up the hero: where the bar stops being transparent */}
      <span id="nav-sentinel" aria-hidden="true" className="absolute top-1/2 left-0 size-px" />
    </section>
  );
}

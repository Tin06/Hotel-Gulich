import Image from "next/image";
import { PhotoButton, type LightboxItem } from "./Lightbox";
import { Reveal } from "./Reveal";
import { HOUSE_CELLS } from "@/lib/content";
import { makeT, type Lang } from "@/lib/i18n";
import { cx, h2, section, wrap } from "@/lib/ui";

export function House({ lang }: { lang: Lang }) {
  const t = makeT(lang);

  const items: LightboxItem[] = HOUSE_CELLS.map((c) => ({
    src: c.photo.src,
    alt: t(c.photo.altKey),
    title: t(c.titleKey),
    sub: t(c.bodyKey),
  }));

  return (
    <section id="house" aria-labelledby="house-h" className={section}>
      <div className={wrap}>
        <Reveal>
          <h2 id="house-h" className={h2}>{t("house.h2")}</h2>
        </Reveal>

        {/* one column on a phone, two from tablet, the full asymmetric grid from
            laptop up. Exactly five cells for five things, no filler tile. */}
        <Reveal className="mt-8 grid auto-rows-[13rem] gap-2 tablet:auto-rows-[15rem] tablet:grid-cols-2 tablet:gap-3 laptop:auto-rows-[15rem] laptop:grid-cols-4 laptop:grid-rows-[15rem_15rem_17rem] monitor:auto-rows-[15rem] monitor:grid-rows-[15rem_15rem_17.5rem]">
          {HOUSE_CELLS.map((cell, n) => (
            <article
              key={cell.titleKey}
              data-t="cell"
              className={cx(
                // `group` is what makes the image's group-hover zoom below fire
                "group relative isolate overflow-hidden rounded-edge bg-surface",
                cell.area,
                n === 0 && "tablet:col-span-2",
                n === 4 && "tablet:col-span-2",
              )}
            >
              <Image
                src={cell.photo.src}
                alt={t(cell.photo.altKey)}
                sizes={cell.sizes}
                placeholder="blur"
                className="absolute inset-0 -z-2 size-full object-cover transition-transform duration-700 ease-(--ease-out-soft) group-hover:scale-[1.045]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-1 bg-[linear-gradient(180deg,rgb(var(--scrim)/0)_28%,rgb(var(--scrim)/0.58)_64%,rgb(var(--scrim)/0.92)_100%)]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-1 p-4 laptop:p-6">
                <h3 className="font-serif text-[1.15rem] text-[#F4F2EA] tablet:text-[1.35rem] laptop:text-[1.6rem]">
                  {t(cell.titleKey)}
                </h3>
                <p className="mt-1 max-w-[38ch] text-[0.86rem] leading-[1.5] text-[#DBD9CE]">
                  {t(cell.bodyKey)}
                </p>
              </div>
              <PhotoButton
                items={items}
                index={n}
                label={`${t("lb.view")}: ${t(cell.titleKey)}`}
                className="absolute inset-0 z-2 size-full"
              >
                <span className="sr-only" />
              </PhotoButton>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

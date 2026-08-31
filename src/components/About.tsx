import Image from "next/image";
import { PhotoButton, type LightboxItem } from "./Lightbox";
import { Reveal } from "./Reveal";
import { ABOUT_PHOTOS, FACTS } from "@/lib/content";
import { makeT, type Key, type Lang } from "@/lib/i18n";
import { cx, h2, section, wrap } from "@/lib/ui";

const BODY: Key[] = ["about.p1", "about.p2", "about.p3", "about.p4"];

export function About({ lang }: { lang: Lang }) {
  const t = makeT(lang);

  const items: LightboxItem[] = ABOUT_PHOTOS.map((p) => ({
    src: p.src,
    alt: t(p.altKey),
    title: t("about.kicker"),
    sub: t(p.altKey),
  }));

  const [house, well, lavender] = ABOUT_PHOTOS;

  return (
    <section id="about" aria-labelledby="about-h" className={section}>
      <div className={wrap}>
        {/* text and the tall facade share a row from laptop up; below that the
            photo leads and the copy follows */}
        <div className="grid items-start gap-8 laptop:grid-cols-[1.12fr_0.88fr] laptop:gap-12 monitor:gap-16">
          <Reveal className="max-laptop:order-2">
            <p className="mb-2 font-serif text-[1.05rem] text-accent laptop:text-[1.15rem] monitor:text-[1.25rem]">
              {t("about.kicker")}
            </p>
            <h2 id="about-h" className={h2}>{t("about.h2")}</h2>
            <div className="mt-6 grid max-w-[64ch] gap-4 text-muted">
              {BODY.map((k) => <p key={k}>{t(k)}</p>)}
            </div>
          </Reveal>

          <Reveal className="max-laptop:order-1 laptop:-mt-14">
            <PhotoButton items={items} index={0} label={`${t("lb.view")}: ${t(house.altKey)}`}>
              <Image
                src={house.src}
                alt={t(house.altKey)}
                sizes="(min-width:64rem) 40vw, 100vw"
                placeholder="blur"
                className="aspect-4/5 w-full rounded-edge object-cover"
              />
            </PhotoButton>
          </Reveal>
        </div>

        {/* both photographs share one row height so the pair reads as one band */}
        <Reveal className="mt-10 grid auto-rows-[15rem] gap-3 tablet:auto-rows-[18rem] tablet:grid-cols-[5fr_7fr] laptop:mt-14 laptop:auto-rows-[22.5rem] laptop:gap-4">
          {[well, lavender].map((p, n) => (
            <PhotoButton
              key={p.altKey}
              items={items}
              index={n + 1}
              label={`${t("lb.view")}: ${t(p.altKey)}`}
              className="h-full"
            >
              <Image
                src={p.src}
                alt={t(p.altKey)}
                sizes={n === 0 ? "(min-width:48rem) 40vw, 100vw" : "(min-width:48rem) 56vw, 100vw"}
                placeholder="blur"
                className="size-full rounded-edge object-cover"
              />
            </PhotoButton>
          ))}
        </Reveal>

        <Reveal className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 laptop:mt-14 laptop:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.key} className="border-t border-line pt-[0.85rem]">
              <div className={cx("font-serif leading-[1.1] text-accent", "text-[1.75rem] monitor:text-[2rem]")}>
                {t(f.valueKey)}
              </div>
              <div className="mt-[0.15rem] text-[0.86rem] text-muted">{t(f.key)}</div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

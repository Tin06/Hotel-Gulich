import { Mark } from "./Mark";
import { Reveal } from "./Reveal";
import { makeT, type Lang } from "@/lib/i18n";
import { btn, cx, section, wrap } from "@/lib/ui";

export function Closing({ lang }: { lang: Lang }) {
  const t = makeT(lang);
  return (
    <section aria-labelledby="closing-h" className={cx(section, "border-y border-line bg-surface text-center")}>
      <Reveal className={wrap}>
        <Mark className="mx-auto mb-7 h-12 w-auto text-accent laptop:h-14" />
        <h2 id="closing-h" className="font-serif text-[2.1rem] leading-[1.08] tablet:text-[2.6rem] laptop:text-[3rem] monitor:text-[3.4rem]">
          {t("close.h2")}
        </h2>
        <p className="mt-4 text-muted">{t("close.sub")}</p>
        <a href="#book" className={cx(btn.gold, btn.sizeLg, "mt-9")}>{t("cta.book")}</a>
      </Reveal>
    </section>
  );
}

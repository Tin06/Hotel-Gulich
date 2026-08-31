import { Reveal } from "./Reveal";
import { PROPERTY, REVIEWS } from "@/lib/content";
import { LOCALE, makeT, type Lang } from "@/lib/i18n";
import { cx, section, vh, wrap } from "@/lib/ui";

export function Reviews({ lang }: { lang: Lang }) {
  const t = makeT(lang);

  return (
    <section id="reviews" aria-labelledby="reviews-h" className={section}>
      <Reveal className={cx(wrap, "grid items-start gap-6 laptop:grid-cols-[minmax(9.5rem,11.25rem)_1fr] laptop:gap-10 monitor:gap-12")}>
        <div>
          {/* Croatian and German write the decimal with a comma, so the headline
              figure goes through Intl like every other number on the page. */}
          <div className="font-serif leading-[0.9] text-accent tabular-nums text-[4rem] tablet:text-[5.5rem] laptop:text-[6.5rem] monitor:text-[7.5rem]">
            {new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: 1 }).format(PROPERTY.rating)}
          </div>
          <p className="mt-3 max-w-[16ch] text-[0.86rem] text-muted">{t("rev.label")}</p>
          <a
            href={PROPERTY.bookingUrl}
            target="_blank"
            rel="noopener"
            className="mt-4 inline-block text-[0.82rem] text-accent underline underline-offset-[3px]"
          >
            {t("rev.link")}
          </a>
          <h2 id="reviews-h" className={vh}>{t("nav.reviews")}</h2>
        </div>

        <div className="grid gap-6 tablet:grid-cols-3 tablet:gap-4 laptop:gap-6 monitor:gap-8">
          {REVIEWS.map((r, n) => (
            <figure
              key={r.quoteKey}
              data-t="quote"
              className={cx(
                "m-0",
                n > 0 && "border-t border-line pt-5 tablet:border-t-0 tablet:border-l tablet:pt-0 tablet:pl-4 laptop:pl-6 monitor:pl-8",
              )}
            >
              <blockquote className="m-0 font-serif leading-[1.5] text-base laptop:text-[1.05rem] monitor:text-[1.08rem]">
                {t(r.quoteKey)}
              </blockquote>
              <figcaption className="mt-4 text-[0.78rem] uppercase tracking-[0.06em] text-muted">
                {t(r.byKey)}
              </figcaption>
            </figure>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

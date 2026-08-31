import { Lockup } from "./Mark";
import { Year } from "./Year";
import { MAP_URL, PROPERTY } from "@/lib/content";
import { makeT, type Lang } from "@/lib/i18n";
import { cx, wrap } from "@/lib/ui";

export function Footer({ lang }: { lang: Lang }) {
  const t = makeT(lang);
  const heading = "font-sans text-[0.72rem] font-semibold uppercase tracking-[0.13em] text-muted";
  const list = "mt-4 grid list-none gap-2 p-0 text-[0.9rem] text-muted";
  const link = "text-muted no-underline transition-colors duration-200 hover:text-accent-hi";

  return (
    <footer id="contact" className="py-12 laptop:py-16 monitor:py-18">
      <div className={wrap}>
        <div className="grid gap-10 tablet:grid-cols-2 laptop:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Lockup className="mb-5 flex items-center gap-3" />
            <ul className={list}>
              <li>{PROPERTY.street}, {PROPERTY.postal} {PROPERTY.city}</li>
              <li>{PROPERTY.region}, Croatia</li>
              <li>
                <a href={MAP_URL} target="_blank" rel="noopener" className={link}>
                  {t("foot.map")}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={heading}>{t("foot.stay")}</h3>
            <ul className={list}>
              <li>{t("foot.checkin")}</li>
              <li>{t("foot.checkout")}</li>
              <li>{t("foot.cancel")}</li>
              <li>{t("foot.pets")}</li>
            </ul>
          </div>

          <div>
            <h3 className={heading}>{t("foot.book")}</h3>
            <ul className={list}>
              <li><a href="#book" className={link}>{t("foot.direct")}</a></li>
              <li>
                <a href={PROPERTY.bookingUrl} target="_blank" rel="noopener" className={link}>
                  Booking.com
                </a>
              </li>
              {/* TODO owner: telephone and e-mail address for this column. */}
            </ul>
          </div>
        </div>

        <div className={cx(
          "mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[0.78rem] text-muted",
        )}>
          <span>&copy; <Year build={new Date().getFullYear()} /> {PROPERTY.name}</span>
          <span>{t("foot.photos")}</span>
        </div>
      </div>
    </footer>
  );
}

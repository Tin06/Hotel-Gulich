"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Lockup } from "./Mark";
import { LANGS, type Lang } from "@/lib/i18n";
import { btn, cx, vh, wrap } from "@/lib/ui";

export type NavStrings = {
  rooms: string;
  house: string;
  reviews: string;
  contact: string;
  book: string;
  menu: string;
  close: string;
};

const LINKS = [
  { href: "#rooms", key: "rooms" },
  { href: "#house", key: "house" },
  { href: "#reviews", key: "reviews" },
  { href: "#contact", key: "contact" },
] as const;

const FOCUSABLE = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';

export function Nav({ lang, s }: { lang: Lang; s: NavStrings }) {
  const [overHero, setOverHero] = useState(true);
  const [menu, setMenu] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  // the bar turns solid halfway up the hero, before the hero buttons would
  // scroll behind a transparent wordmark
  useEffect(() => {
    const sentinel = document.getElementById("nav-sentinel");
    if (!sentinel) return;
    const io = new IntersectionObserver(([e]) => setOverHero(e.isIntersecting), {
      rootMargin: "-64px 0px 0px 0px",
    });
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menu]);

  // Escape closes, and Tab cycles inside the sheet. Without the trap the sheet
  // claims aria-modal="true" while the header, main and footer stay in the tab
  // order, so a keyboard visitor tabs into controls hidden behind the overlay.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenu(false); burger.current?.focus(); return; }
      if (e.key !== "Tab") return;
      const root = sheet.current;
      if (!root) return;
      const focusable = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!root.contains(active)) { e.preventDefault(); first.focus(); return; }
      if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <>
      <header
        className={cx(
          "fixed inset-x-0 top-0 z-50 isolate flex h-16 items-center border-b monitor:h-[4.5rem]",
          "transition-[background-color,border-color,backdrop-filter] duration-300",
          overHero
            ? "border-transparent before:pointer-events-none before:absolute before:inset-x-0 before:-bottom-11 before:top-0 before:-z-1 before:bg-[linear-gradient(180deg,rgb(var(--scrim)/0.7),rgb(var(--scrim)/0))]"
            : "border-line bg-bg/90 backdrop-blur-[14px] backdrop-saturate-150",
        )}
      >
        <div className={cx(wrap, "flex items-center justify-between gap-6")}>
          <Link href={`/${lang}`} aria-label="Castello Gulich, Poreč"
            className={cx("flex items-center gap-3 no-underline", overHero && "text-[#EDEAE1]")}>
            <Lockup className="flex items-center gap-3" />
          </Link>

          <div className="flex items-center gap-3 tablet:gap-4 laptop:gap-6">
            <ul data-t="nav-links" className="hidden list-none items-center gap-4 whitespace-nowrap laptop:flex laptop:gap-5 monitor:gap-7">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className={cx(
                      "text-sm no-underline opacity-85 transition-[opacity,color] duration-200 hover:opacity-100 hover:text-accent-hi",
                      overHero ? "text-[#F2F0E8]" : "text-fg",
                    )}
                  >
                    {s[l.key]}
                  </a>
                </li>
              ))}
            </ul>

            <LangSwitch lang={lang} overHero={overHero} className="hidden tablet:flex" />

            <Link href="#book" className={cx(btn.gold, btn.size)}>
              {s.book}
            </Link>

            <button
              ref={burger}
              type="button"
              aria-expanded={menu}
              aria-controls="nav-sheet"
              onClick={() => setMenu((v) => !v)}
              className={cx(
                "grid size-11 cursor-pointer place-items-center rounded-edge border laptop:hidden",
                overHero ? "border-white/30 text-[#EDEAE1]" : "border-line text-fg",
              )}
            >
              <span className="relative block h-px w-[18px] bg-current before:absolute before:-top-1.5 before:left-0 before:h-px before:w-[18px] before:bg-current after:absolute after:top-1.5 after:left-0 after:h-px after:w-[18px] after:bg-current" />
              <span className={vh}>{s.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div
          ref={sheet}
          id="nav-sheet"
          role="dialog"
          aria-modal="true"
          aria-label={s.menu}
          // overflow-y-auto: the sheet is taller than a phone in landscape, and
          // body scrolling is locked while it is open, so without its own
          // scroller the language switch and Book button are unreachable.
          className={cx(
            wrap,
            "fixed inset-0 z-60 flex flex-col overflow-y-auto overscroll-contain bg-bg py-5 laptop:hidden",
          )}
        >
          <div className="mb-8 flex h-16 items-center justify-between">
            <Lockup className="flex items-center gap-3" />
            <button
              type="button"
              onClick={() => { setMenu(false); burger.current?.focus(); }}
              autoFocus
              className="grid size-11 cursor-pointer place-items-center rounded-edge border border-line text-2xl leading-none"
            >
              <span aria-hidden="true">&times;</span>
              <span className={vh}>{s.close}</span>
            </button>
          </div>
          <ul className="grid list-none gap-1 p-0">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setMenu(false)}
                  className="block border-b border-line py-4 font-serif text-3xl no-underline"
                >
                  {s[l.key]}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center justify-between gap-4 pt-8">
            <LangSwitch lang={lang} overHero={false} className="flex" />
            <Link href="#book" onClick={() => setMenu(false)} className={cx(btn.gold, btn.size)}>
              {s.book}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

/** Real links, so each language is a shareable URL and works without script. */
function LangSwitch({ lang, overHero, className }: { lang: Lang; overHero: boolean; className: string }) {
  return (
    <div
      className={cx(
        "gap-[2px] rounded-edge border p-[2px]",
        overHero ? "border-white/22 bg-[rgb(var(--scrim)/0.42)]" : "border-line bg-surface/70",
        className,
      )}
    >
      {LANGS.map((l) => {
        const active = l === lang;
        return (
          <Link
            key={l}
            href={`/${l}`}
            hrefLang={l}
            aria-current={active ? "true" : undefined}
            className={cx(
              "rounded-edge px-2 py-[0.32rem] text-[0.72rem] uppercase tracking-[0.1em] no-underline transition-[background-color,opacity] duration-200",
              active
                ? "bg-accent font-semibold text-on-accent opacity-100"
                : cx("opacity-60 hover:opacity-100", overHero ? "text-[#EDEAE1]" : "text-fg"),
            )}
          >
            {l}
          </Link>
        );
      })}
    </div>
  );
}

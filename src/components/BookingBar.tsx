"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BedIcon, CalendarIcon, GuestsIcon, ArrowLeft, ArrowRight } from "./Mark";
import { DAY, iso, midnight, submitBooking, type BookingState } from "@/lib/booking";
import { LOCALE, plural, type Lang } from "@/lib/i18n";
import type { RoomId } from "@/lib/content";
import { btn, carBtn, cx, fieldLabel, picker, popover, vh, wrap } from "@/lib/ui";

export type BookingStrings = {
  title: string; checkin: string; checkout: string; guests: string; roomtype: string;
  pick: string; caltitle: string; clear: string; prevmonth: string; nextmonth: string;
  adults: string; children: string; rooms: string; less: string; more: string;
  errDates: string; errOrder: string; hintIn: string; hintOut: string;
  note: string; sending: string; book: string;
  anyroom: string; anyroomSub: string;
  doubleName: string; doubleMeta: string; twinName: string; twinMeta: string;
};

type Phase = "from" | "to";

export function BookingBar({ lang, s }: { lang: Lang; s: BookingStrings }) {
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [roomType, setRoomType] = useState<RoomId | "any">("any");
  const [openPop, setOpenPop] = useState<null | "cal" | "guests" | "room">(null);
  const [phase, setPhase] = useState<Phase>("from");
  // which field the calendar hangs off. Tracked separately from `phase` so the
  // popover stays under the control the visitor actually clicked instead of
  // hopping to the other column as the phase advances mid-pick.
  const [calAnchor, setCalAnchor] = useState<Phase>("from");
  const [error, setError] = useState<null | "dates" | "order">(null);
  const [busy, setBusy] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  // a room card can preselect its own type before jumping here
  useEffect(() => {
    const onPick = (e: Event) => setRoomType((e as CustomEvent<RoomId>).detail);
    window.addEventListener("cg:room-type", onPick);
    return () => window.removeEventListener("cg:room-type", onPick);
  }, []);

  useEffect(() => {
    if (!openPop) return;
    const onDown = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenPop(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenPop(null); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openPop]);

  const fmt = useMemo(
    () => new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "short" }),
    [lang],
  );

  const pickDay = useCallback(
    (d: Date) => {
      setError(null);
      if (phase === "from" || !from || d <= from) {
        setFrom(d); setTo(null); setPhase("to");
      } else {
        setTo(d); setPhase("from");
        setTimeout(() => setOpenPop(null), 160);
      }
    },
    [phase, from],
  );

  const openCal = (anchor: Phase, nextPhase: Phase) => {
    setPhase(nextPhase);
    setCalAnchor(anchor);
    setOpenPop(openPop === "cal" ? null : "cal");
  };

  const roomLabel =
    roomType === "any" ? s.anyroom : roomType === "double" ? s.doubleName : s.twinName;

  const guestLabel = [
    plural(lang, "adults", adults),
    ...(children > 0 ? [plural(lang, "children", children)] : []),
    plural(lang, "rooms", rooms),
  ].join(", ");

  const nights = from && to ? Math.round((+to - +from) / DAY) : 0;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!from || !to) { setError("dates"); return; }
    if (to <= from) { setError("order"); return; }
    setError(null);
    setBusy(true);
    const state: BookingState = {
      checkin: iso(from), checkout: iso(to), adults, children, rooms, roomType, lang,
    };
    submitBooking(state);
    setTimeout(() => setBusy(false), 900);
  }

  const calendar =
    openPop === "cal" ? (
      <Calendar
        lang={lang} s={s} from={from} to={to} phase={phase}
        onPick={pickDay}
        onClear={() => { setFrom(null); setTo(null); setPhase("from"); }}
      />
    ) : null;

  return (
    <section id="book" aria-labelledby="book-h" className="relative z-20 -mt-10 tablet:-mt-14 laptop:-mt-20">
      <div className={wrap}>
        <h2 id="book-h" className={vh}>{s.title}</h2>
        <div
          ref={barRef}
          className="rounded-edge border border-line bg-surface p-4 shadow-[0_24px_60px_rgb(var(--scrim)/0.45)] tablet:p-5 laptop:p-6"
        >
          <form
            onSubmit={onSubmit}
            noValidate
            className="grid items-end gap-4 tablet:grid-cols-2 laptop:grid-cols-[1fr_1fr_1fr_1fr_auto]"
          >
            <Field label={s.checkin} error={error === "dates" ? s.errDates : null}>
              <button
                type="button"
                aria-expanded={openPop === "cal" && calAnchor === "from"}
                aria-haspopup="dialog"
                onClick={() => openCal("from", "from")}
                className={picker}
              >
                <Value empty={!from}>{from ? fmt.format(from) : s.pick}</Value>
                <CalendarIcon className="size-[15px] shrink-0 text-muted" />
              </button>
              {calAnchor === "from" && calendar}
            </Field>

            <Field label={s.checkout} error={error === "order" ? s.errOrder : null}>
              <button
                type="button"
                aria-expanded={openPop === "cal" && calAnchor === "to"}
                aria-haspopup="dialog"
                onClick={() => openCal("to", from ? "to" : "from")}
                className={picker}
              >
                <Value empty={!to}>{to ? fmt.format(to) : s.pick}</Value>
                <CalendarIcon className="size-[15px] shrink-0 text-muted" />
              </button>
              {calAnchor === "to" && calendar}
            </Field>

            <Field label={s.guests}>
              <button
                type="button"
                aria-expanded={openPop === "guests"}
                aria-haspopup="dialog"
                onClick={() => setOpenPop(openPop === "guests" ? null : "guests")}
                className={picker}
              >
                <Value>{guestLabel}</Value>
                <GuestsIcon className="size-[15px] shrink-0 text-muted" />
              </button>
              {openPop === "guests" && (
                <div role="dialog" aria-label={s.guests} data-open="true" className={cx(popover, "min-w-[280px]")}>
                  <Stepper label={s.adults} value={adults} min={1} max={12} set={setAdults} s={s} />
                  <Stepper label={s.children} value={children} min={0} max={8} set={setChildren} s={s} />
                  <Stepper label={s.rooms} value={rooms} min={1} max={6} set={setRooms} s={s} />
                </div>
              )}
            </Field>

            <Field label={s.roomtype}>
              <button
                type="button"
                aria-expanded={openPop === "room"}
                aria-haspopup="dialog"
                onClick={() => setOpenPop(openPop === "room" ? null : "room")}
                className={picker}
              >
                <Value empty={roomType === "any"}>{roomLabel}</Value>
                <BedIcon className="size-[15px] shrink-0 text-muted" />
              </button>
              {openPop === "room" && (
                <div
                  role="dialog" aria-label={s.roomtype} data-open="true"
                  className={cx(popover, "laptop:right-0 laptop:left-auto")}
                >
                  <ul role="radiogroup" aria-label={s.roomtype} className="grid list-none gap-[2px] p-0 tablet:min-w-[270px]">
                    {([
                      ["any", s.anyroom, s.anyroomSub],
                      ["double", s.doubleName, s.doubleMeta],
                      ["twin", s.twinName, s.twinMeta],
                    ] as const).map(([id, title, sub]) => (
                      <li key={id}>
                        <button
                          type="button" role="radio" aria-checked={roomType === id}
                          onClick={() => { setRoomType(id); setOpenPop(null); }}
                          className={cx(
                            "flex w-full cursor-pointer flex-col items-start gap-[0.1rem] rounded-edge border px-3 py-[0.6rem] text-left transition-colors duration-200",
                            roomType === id
                              ? "border-accent bg-accent/15"
                              : "border-transparent hover:bg-surface-2",
                          )}
                        >
                          <span className="text-[0.95rem]">{title}</span>
                          <span className="text-[0.78rem] text-muted tabular-nums">{sub}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Field>

            <button type="submit" disabled={busy} className={cx(btn.gold, btn.sizeLg, "max-tablet:w-full tablet:col-span-2 laptop:col-span-1")}>
              {s.book}
            </button>
          </form>

          {/* Engine mount. Drop a Phobs or SiteMinder widget in here and switch
              the adapter in lib/booking.ts; nothing else has to change. */}
          <div id="booking-engine-mount" hidden />

          <p className="mt-4 text-[0.78rem] text-muted">{s.note}</p>
          <p role="status" aria-live="polite" className={vh}>
            {from && to ? `${fmt.format(from)} ${fmt.format(to)}, ${plural(lang, "nights", nights)}, ${roomLabel}` : ""}
            {busy ? ` ${s.sending}` : ""}
          </p>
        </div>
      </div>
    </section>
  );
}

function Field({ label, error, children }: { label: string; error?: string | null; children: React.ReactNode }) {
  return (
    // the error tint is scoped to the field's own picker with `>`, so it cannot
    // bleed into the calendar's day cells when the popover hangs off this field
    <div className={cx("relative flex min-w-0 flex-col gap-2", error && "[&>button]:border-accent-hi")}>
      <span data-t="field-label" className={fieldLabel}>{label}</span>
      {children}
      {error && <span className="text-[0.78rem] font-semibold text-accent-hi">{error}</span>}
    </div>
  );
}

function Value({ empty, children }: { empty?: boolean; children: React.ReactNode }) {
  return (
    <span data-t="picker-value" data-empty={empty ? "true" : "false"} className={cx("truncate tabular-nums", empty && "text-muted")}>{children}</span>
  );
}

function Stepper({
  label, value, min, max, set, s,
}: {
  label: string; value: number; min: number; max: number;
  set: (n: number) => void; s: BookingStrings;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-[0.55rem] not-first:border-t not-first:border-line">
      <span className="text-[0.9rem]">{label}</span>
      <span className="flex items-center gap-2">
        <StepBtn onClick={() => set(Math.max(min, value - 1))} disabled={value <= min} label={s.less}>&minus;</StepBtn>
        <span aria-live="polite" className="min-w-6 text-center tabular-nums">{value}</span>
        <StepBtn onClick={() => set(Math.min(max, value + 1))} disabled={value >= max} label={s.more}>+</StepBtn>
      </span>
    </div>
  );
}

function StepBtn({ children, onClick, disabled, label }: { children: React.ReactNode; onClick: () => void; disabled: boolean; label: string }) {
  return (
    <button
      type="button" onClick={onClick} disabled={disabled}
      className="grid size-[30px] cursor-pointer place-items-center rounded-edge border border-line leading-none transition-colors duration-200 hover:not-disabled:border-accent hover:not-disabled:text-accent-hi disabled:cursor-not-allowed disabled:opacity-30"
    >
      {children}
      <span className={vh}>{label}</span>
    </button>
  );
}

/** Splits a month into calendar weeks, padded so every week has seven cells. */
function weeksOf(month: Date) {
  const lead = (month.getDay() + 6) % 7; // Monday-first, matching all three locales
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: total }, (_, n) => new Date(month.getFullYear(), month.getMonth(), n + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** Two months side by side on laptop, one stacked column on a phone. */
function Calendar({
  lang, s, from, to, phase, onPick, onClear,
}: {
  lang: Lang; s: BookingStrings; from: Date | null; to: Date | null; phase: Phase;
  onPick: (d: Date) => void; onClear: () => void;
}) {
  const today = useMemo(() => midnight(new Date()), []);
  const [cursor, setCursor] = useState(() =>
    from ? new Date(from.getFullYear(), from.getMonth(), 1) : new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const popRef = useRef<HTMLDivElement>(null);

  // Only the months actually on screen are rendered. Rendering the second one
  // behind `hidden` would let arrow-key navigation target a display:none cell,
  // where .focus() is a no-op and the visitor is dropped out of the calendar.
  const [twoUp, setTwoUp] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 64rem)");
    const sync = () => setTwoUp(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const offsets = twoUp ? [0, 1] : [0];

  // focus is moved in an effect rather than a rAF so it always runs after the
  // month it targets has actually been committed to the DOM
  const [focusDay, setFocusDay] = useState<string | null>(null);
  useEffect(() => {
    if (!focusDay) return;
    popRef.current?.querySelector<HTMLButtonElement>(`[data-d="${focusDay}"]:not(:disabled)`)?.focus();
    setFocusDay(null);
  }, [focusDay]);

  const monthName = useMemo(
    () => new Intl.DateTimeFormat(LOCALE[lang], { month: "long", year: "numeric" }),
    [lang],
  );
  const dayName = useMemo(
    () => new Intl.DateTimeFormat(LOCALE[lang], { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    [lang],
  );
  const weekdays = useMemo(() => {
    const monday = new Date(2024, 0, 1);
    const f = new Intl.DateTimeFormat(LOCALE[lang], { weekday: "short" });
    return Array.from({ length: 7 }, (_, i) => f.format(new Date(+monday + i * DAY)));
  }, [lang]);

  const move = (isoStr: string, days: number) => {
    const [y, m, d] = isoStr.split("-").map(Number);
    const next = new Date(y, m - 1, d + days);
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const last = new Date(cursor.getFullYear(), cursor.getMonth() + offsets.length, 0);
    if (next < first || next > last) setCursor(new Date(next.getFullYear(), next.getMonth(), 1));
    setFocusDay(iso(next));
  };

  return (
    <div
      ref={popRef}
      role="dialog"
      aria-label={s.caltitle}
      data-open="true"
      className={popover}
      onKeyDown={(e) => {
        const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-d]");
        if (!cell) return;
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (step) { e.preventDefault(); move(cell.dataset.d!, step); }
      }}
    >
      <div className="flex flex-col gap-6 laptop:flex-row laptop:gap-7">
        {offsets.map((offset) => {
          const month = new Date(cursor.getFullYear(), cursor.getMonth() + offset, 1);
          const atStart = cursor <= new Date(today.getFullYear(), today.getMonth(), 1);
          const isLastShown = offset === offsets.length - 1;
          return (
            <div key={offset} className="laptop:min-w-[246px]">
              <div className="mb-3 flex items-center justify-between">
                {offset === 0 ? (
                  <button type="button" disabled={atStart} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className={cx(carBtn, "size-8")}>
                    <ArrowLeft className="size-4" /><span className={vh}>{s.prevmonth}</span>
                  </button>
                ) : <span className="size-8" />}
                <span className="font-serif text-[1.15rem] capitalize">{monthName.format(month)}</span>
                {/* the forward control belongs to whichever month is last shown */}
                <button
                  type="button"
                  onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
                  className={cx(carBtn, "size-8", !isLastShown && "invisible")}
                >
                  <ArrowRight className="size-4" /><span className={vh}>{s.nextmonth}</span>
                </button>
              </div>
              {/* one grid per month, with real rows: a role="grid" whose cells
                  are not wrapped in role="row" is an invalid structure screen
                  readers cannot navigate. Each row carries its own seven-column
                  grid, so the layout holds without display:contents — which is
                  unreliable for elements that must stay in the a11y tree. */}
              <div role="grid" aria-label={monthName.format(month)}>
                <div role="row" className="grid grid-cols-7">
                  {weekdays.map((w, i) => (
                    <span key={i} role="columnheader" className="pb-[0.35rem] text-center text-[0.66rem] uppercase tracking-[0.08em] text-muted">
                      {w}
                    </span>
                  ))}
                </div>
                {weeksOf(month).map((week, w) => (
                  <div key={w} role="row" className="grid grid-cols-7">
                    {week.map((date, d) => {
                      if (!date) return <span key={d} role="gridcell" />;
                      const past = date < today;
                      const edge = (from && +date === +from) || (to && +date === +to);
                      const inRange = from && to && date > from && date < to;
                      return (
                        <button
                          key={d}
                          type="button" role="gridcell"
                          data-d={iso(date)} disabled={past}
                          aria-label={dayName.format(date)}
                          aria-selected={edge ? true : undefined}
                          onClick={() => onPick(date)}
                          className={cx(
                            "grid aspect-square cursor-pointer place-items-center rounded-edge border-0 bg-transparent text-[0.85rem] tabular-nums",
                            "hover:not-disabled:bg-surface-2 disabled:cursor-not-allowed disabled:text-muted/55",
                            inRange && "bg-accent/20",
                            edge && "bg-accent font-semibold text-on-accent",
                          )}
                        >
                          {date.getDate()}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4">
        <span className="text-[0.8rem] text-muted">{phase === "from" ? s.hintIn : s.hintOut}</span>
        <button type="button" onClick={onClear} className="cursor-pointer border-0 bg-transparent p-0 text-[0.8rem] text-accent underline underline-offset-[3px]">
          {s.clear}
        </button>
      </div>
    </div>
  );
}

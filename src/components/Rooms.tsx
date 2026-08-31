"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ExpandIcon } from "./Mark";
import { PhotoButton, useLightbox, type LightboxItem } from "./Lightbox";
import type { RoomId } from "@/lib/content";
import { btn, carBtn, carBtnOnPhoto, cx, h2, lead, section, vh, wrap } from "@/lib/ui";

export type RoomView = {
  id: RoomId;
  name: string;
  meta: string;
  body: string;
  photos: { src: import("next/image").StaticImageData; alt: string }[];
};

export type RoomsStrings = {
  heading: string; lead: string; prev: string; next: string;
  photoPrev: string; photoNext: string; zoom: string; book: string;
  amenities: string[];
};

export function Rooms({ rooms, s }: { rooms: RoomView[]; s: RoomsStrings }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const goRoom = useCallback((d: number) => {
    const el = track.current;
    if (!el) return;
    const slides = Array.from(el.children) as HTMLElement[];
    const next = Math.min(slides.length - 1, Math.max(0, index + d));
    const base = el.getBoundingClientRect().left - el.scrollLeft;
    el.scrollTo({ left: slides[next].getBoundingClientRect().left - base, behavior: "smooth" });
    setIndex(next);
  }, [index]);

  return (
    <section id="rooms" aria-labelledby="rooms-h" className={section}>
      <div className={wrap}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="rooms-h" className={h2}>{s.heading}</h2>
            <p className={lead}>{s.lead}</p>
          </div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="flex w-12 gap-[5px] monitor:w-20">
              {rooms.map((_, n) => (
                <i key={n} className={cx("h-[2px] flex-1 rounded-edge transition-colors duration-300", n === index ? "bg-accent" : "bg-line")} />
              ))}
            </span>
            <button type="button" onClick={() => goRoom(-1)} disabled={index <= 0} className={carBtn}>
              <ArrowLeft className="size-4" /><span className={vh}>{s.prev}</span>
            </button>
            <button type="button" onClick={() => goRoom(1)} disabled={index >= rooms.length - 1} className={carBtn}>
              <ArrowRight className="size-4" /><span className={vh}>{s.next}</span>
            </button>
          </div>
        </div>
      </div>

      <div className={wrap}>
        <p role="status" aria-live="polite" className={vh}>
          {`${rooms[index]?.name} (${index + 1}/${rooms.length})`}
        </p>
        <div
          ref={track}
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label={s.heading}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); goRoom(1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); goRoom(-1); }
          }}
          onScroll={() => {
            const el = track.current;
            if (!el) return;
            const slides = Array.from(el.children) as HTMLElement[];
            const base = el.getBoundingClientRect().left - el.scrollLeft;
            let best = 0, dist = Infinity;
            slides.forEach((sl, i) => {
              const d = Math.abs(sl.getBoundingClientRect().left - base - el.scrollLeft);
              if (d < dist) { dist = d; best = i; }
            });
            setIndex(best);
          }}
          data-t="room-track"
          className="scrollbar-none mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth pb-2 focus-visible:outline-offset-6 laptop:gap-8"
        >
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} s={s} />
          ))}
        </div>
      </div>
    </section>
  );
}

function RoomCard({ room, s }: { room: RoomView; s: RoomsStrings }) {
  const items: LightboxItem[] = room.photos.map((p) => ({
    src: p.src, alt: p.alt, title: room.name, sub: room.meta,
  }));

  return (
    <article
      role="group"
      aria-roledescription="slide"
      className="grid w-full shrink-0 snap-start items-center gap-5 laptop:grid-cols-[1.34fr_0.66fr] laptop:gap-8"
    >
      <Gallery items={items} s={s} />
      <div className="flex flex-col items-start gap-6">
        <div>
          <h3 className="font-serif text-[1.5rem] laptop:text-[1.75rem] monitor:text-[2rem]">{room.name}</h3>
          <p className="mt-2 text-[0.85rem] uppercase tracking-[0.06em] text-accent tabular-nums">{room.meta}</p>
          <p className="mt-4 max-w-[52ch] text-muted">{room.body}</p>
          <ul className="mt-5 flex list-none flex-wrap gap-x-2 gap-y-2 p-0">
            {s.amenities.map((a) => (
              <li key={a} className="rounded-edge border border-line px-[0.6rem] py-[0.28rem] text-[0.78rem] text-muted">{a}</li>
            ))}
          </ul>
        </div>
        <a
          href="#book"
          onClick={() => window.dispatchEvent(new CustomEvent<RoomId>("cg:room-type", { detail: room.id }))}
          className={cx(btn.ghost, btn.size)}
        >
          {s.book}
        </a>
      </div>
    </article>
  );
}

/** The photo carousel inside a room card, plus the control that opens it large. */
function Gallery({ items, s }: { items: LightboxItem[]; s: RoomsStrings }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const { open } = useLightbox();

  const go = (d: number) => {
    const el = track.current;
    if (!el) return;
    const slides = Array.from(el.children) as HTMLElement[];
    const next = Math.min(slides.length - 1, Math.max(0, i + d));
    const base = el.getBoundingClientRect().left - el.scrollLeft;
    el.scrollTo({ left: slides[next].getBoundingClientRect().left - base, behavior: "smooth" });
    setI(next);
  };

  return (
    <div className="relative isolate overflow-hidden rounded-edge bg-surface">
      <div
        ref={track}
        onScroll={() => {
          const el = track.current;
          if (!el) return;
          const slides = Array.from(el.children) as HTMLElement[];
          const base = el.getBoundingClientRect().left - el.scrollLeft;
          let best = 0, dist = Infinity;
          slides.forEach((sl, n) => {
            const d = Math.abs(sl.getBoundingClientRect().left - base - el.scrollLeft);
            if (d < dist) { dist = d; best = n; }
          });
          setI(best);
        }}
        data-t="gal-track"
        className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth"
      >
        {items.map((item, n) => (
          <PhotoButton
            key={n}
            items={items}
            index={n}
            label={`${s.zoom}: ${item.alt}`}
            className="w-full shrink-0 snap-center"
          >
            <Image
              src={item.src}
              alt={item.alt}
              sizes="(min-width:64rem) 62vw, 100vw"
              placeholder="blur"
              className="aspect-4/3 w-full object-cover"
            />
          </PhotoButton>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-between p-3">
        <button type="button" onClick={() => go(-1)} disabled={i <= 0} className={cx(carBtnOnPhoto, "pointer-events-auto")}>
          <ArrowLeft className="size-4" /><span className={vh}>{s.photoPrev}</span>
        </button>
        <button type="button" onClick={() => go(1)} disabled={i >= items.length - 1} className={cx(carBtnOnPhoto, "pointer-events-auto")}>
          <ArrowRight className="size-4" /><span className={vh}>{s.photoNext}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => open(items, i)}
        className={cx(carBtnOnPhoto, "absolute top-3 right-3 z-2")}
      >
        <ExpandIcon className="size-4" /><span className={vh}>{s.zoom}</span>
      </button>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 bottom-4 flex gap-1">
        {items.map((_, n) => (
          <i key={n} className={cx("h-[2px] flex-1 rounded-edge transition-colors duration-300", n === i ? "bg-[#F2F0E8]" : "bg-white/35")} />
        ))}
      </div>
    </div>
  );
}

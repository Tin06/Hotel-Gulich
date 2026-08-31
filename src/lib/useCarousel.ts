"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/**
 * Snap-scroll carousel plumbing, shared by the room track and the photo gallery
 * inside each room card. Both are the same mechanism: a horizontally scrolling
 * flex row whose children are the slides, driven either by the arrow buttons or
 * by the visitor's own swipe.
 *
 * `onScroll` reads layout for every slide, so it is coalesced into one
 * requestAnimationFrame per frame rather than running on every scroll event —
 * momentum scrolling on a phone fires those far faster than the page can
 * usefully repaint.
 */
export function useCarousel(track: RefObject<HTMLDivElement | null>) {
  const [index, setIndex] = useState(0);
  const frame = useRef(0);

  const slidesOf = (el: HTMLElement) => Array.from(el.children) as HTMLElement[];

  /** Distance from a slide's left edge to the track's, independent of scroll. */
  const offsetOf = (slide: HTMLElement, el: HTMLElement) =>
    slide.getBoundingClientRect().left - el.getBoundingClientRect().left;

  const go = useCallback(
    (delta: number) => {
      const el = track.current;
      if (!el) return;
      const slides = slidesOf(el);
      if (slides.length === 0) return;
      const next = Math.min(slides.length - 1, Math.max(0, index + delta));
      el.scrollTo({ left: el.scrollLeft + offsetOf(slides[next], el), behavior: "smooth" });
      setIndex(next);
    },
    [index, track],
  );

  const onScroll = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = track.current;
      if (!el) return;
      let best = 0;
      let dist = Infinity;
      slidesOf(el).forEach((slide, i) => {
        const d = Math.abs(offsetOf(slide, el));
        if (d < dist) { dist = d; best = i; }
      });
      setIndex(best);
    });
  }, [track]);

  useEffect(() => () => { if (frame.current) cancelAnimationFrame(frame.current); }, []);

  return { index, go, onScroll };
}

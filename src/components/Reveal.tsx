"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/ui";

/**
 * Fades a block in as it enters the viewport. Uses IntersectionObserver rather
 * than a scroll listener, and starts visible when the visitor asked for reduced
 * motion so nothing is ever hidden behind an animation that will not run.
 *
 * The hidden state lives in CSS, behind `@media (scripting: enabled)`, rather
 * than in a class applied here, so the server-rendered markup is visible on its
 * own. A visitor without JavaScript, or one whose hydration fails, reads the
 * page instead of a blank column.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry], obs) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref as never} data-shown={shown ? "true" : "false"} className={cx("reveal", className)}>
      {children}
    </Tag>
  );
}

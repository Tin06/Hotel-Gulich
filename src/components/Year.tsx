"use client";

import { useEffect, useState } from "react";

/**
 * The language pages are prerendered, so a year read with `new Date()` in a
 * Server Component freezes on the day of the build and a site built in December
 * shows the wrong year all through the next one.
 *
 * `build` is that prerendered value: it is what the server emits, what hydration
 * matches, and what a visitor without JavaScript reads. The effect then re-reads
 * the real year in the browser and re-renders only when the two differ.
 */
export function Year({ build }: { build: number }) {
  const [year, setYear] = useState(build);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}

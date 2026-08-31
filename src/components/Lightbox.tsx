"use client";

import Image, { type StaticImageData } from "next/image";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight } from "./Mark";
import { cx, vh } from "@/lib/ui";

export type LightboxItem = {
  src: StaticImageData;
  alt: string;
  title: string;
  sub: string;
};

type Ctx = { open: (items: LightboxItem[], index: number) => void };
const LightboxCtx = createContext<Ctx | null>(null);

export function useLightbox() {
  const ctx = useContext(LightboxCtx);
  if (!ctx) throw new Error("useLightbox used outside LightboxProvider");
  return ctx;
}

export function LightboxProvider({
  children,
  closeLabel,
  prevLabel,
  nextLabel,
}: {
  children: ReactNode;
  closeLabel: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const restoreTo = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const [items, setItems] = useState<LightboxItem[]>([]);
  const [i, setI] = useState(0);

  const open = useCallback((next: LightboxItem[], index: number) => {
    restoreTo.current = document.activeElement as HTMLElement | null;
    setItems(next);
    setI(index);
    const dlg = dialog.current;
    if (dlg && !dlg.open) dlg.showModal();
    document.body.style.overflow = "hidden";
  }, []);

  const go = useCallback(
    (d: number) =>
      setI((prev) => {
        const next = prev + d;
        return next < 0 || next >= items.length ? prev : next;
      }),
    [items.length],
  );

  // native <dialog> gives the focus trap, Escape and the inert background
  useEffect(() => {
    const dlg = dialog.current;
    if (!dlg) return;
    const onClose = () => {
      document.body.style.overflow = "";
      restoreTo.current?.focus();
    };
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, []);

  const current = items[i];
  const total = items.length;

  return (
    <LightboxCtx.Provider value={{ open }}>
      {children}
      <dialog
        ref={dialog}
        aria-label={current?.title}
        onClick={(e) => {
          const el = e.target as HTMLElement;
          if (el === dialog.current || el.dataset.lbBackdrop === "true") dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
        data-t="lb"
        className={cx(
          "m-0 h-dvh max-h-dvh w-screen max-w-none overflow-hidden border-0 bg-transparent p-0 text-[#F4F2EA]",
          "backdrop:bg-[rgb(16_18_12/0.95)] backdrop:backdrop-blur-[10px]",
        )}
      >
        {current && (
          <>
            <div
              data-lb-backdrop="true"
              className={cx(
                "grid size-full place-items-center",
                "px-3 pt-12 pb-20 tablet:px-8 tablet:py-16 laptop:px-16 laptop:py-18",
              )}
            >
              {/* the stage shrink-wraps the photo so the caption sits on the
                  image itself rather than floating in the viewport */}
              <figure data-t="lb-stage" className="relative m-0 max-h-full max-w-full leading-[0]">
                <Image
                  src={current.src}
                  alt={current.alt}
                  sizes="(min-width:64rem) 80vw, 96vw"
                  placeholder="blur"
                  className="block h-auto max-h-[calc(100dvh-9rem)] w-auto max-w-full rounded-edge tablet:max-h-[calc(100dvh-8rem)]"
                />
                <figcaption
                  data-t="lb-cap"
                  className={cx(
                    "absolute inset-x-0 bottom-0 rounded-b-edge p-4 text-left leading-[1.45] tablet:p-6 laptop:p-7",
                    "bg-[linear-gradient(180deg,rgb(16_18_12/0),rgb(16_18_12/0.55)_42%,rgb(16_18_12/0.9))]",
                  )}
                >
                  <span className="block font-serif text-[1.15rem] text-[#F4F2EA] tablet:text-[1.4rem] laptop:text-[1.75rem]">
                    {current.title}
                  </span>
                  <span className="mt-[0.15rem] block text-[0.85rem] text-[#DCDAD0]">
                    {current.sub}
                  </span>
                </figcaption>
              </figure>
            </div>

            {total > 1 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-6 left-1/2 flex w-[min(220px,42vw)] -translate-x-1/2 gap-[5px] tablet:top-8"
              >
                {items.map((_, n) => (
                  <i
                    key={n}
                    className={cx(
                      "h-[2px] flex-1 rounded-edge transition-colors duration-300",
                      n === i ? "bg-[#F2F0E8]" : "bg-white/30",
                    )}
                  />
                ))}
              </div>
            )}

            <LbButton
              onClick={() => dialog.current?.close()}
              label={closeLabel}
              className="top-3 right-3 text-2xl leading-none tablet:top-6 tablet:right-6"
            >
              <span aria-hidden="true">&times;</span>
            </LbButton>

            {total > 1 && (
              <>
                <LbButton
                  onClick={() => go(-1)}
                  label={prevLabel}
                  disabled={i <= 0}
                  className="bottom-4 left-[calc(50%-52px)] tablet:top-1/2 tablet:bottom-auto tablet:left-6 tablet:-translate-y-1/2"
                >
                  <ArrowLeft className="size-[17px]" />
                </LbButton>
                <LbButton
                  onClick={() => go(1)}
                  label={nextLabel}
                  disabled={i >= total - 1}
                  className="right-[calc(50%-52px)] bottom-4 tablet:top-1/2 tablet:right-6 tablet:bottom-auto tablet:-translate-y-1/2"
                >
                  <ArrowRight className="size-[17px]" />
                </LbButton>
              </>
            )}

            <p role="status" aria-live="polite" className={vh}>
              {`${current.title} (${i + 1}/${total})`}
            </p>
          </>
        )}
      </dialog>
    </LightboxCtx.Provider>
  );
}

function LbButton({
  children,
  onClick,
  label,
  disabled,
  className,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  disabled?: boolean;
  className: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "absolute z-3 grid size-11 cursor-pointer place-items-center rounded-edge",
        "border border-white/28 bg-[rgb(16_18_12/0.55)] text-[#F2F0E8] backdrop-blur-[6px]",
        "transition-[background-color,border-color,opacity] duration-200",
        "hover:not-disabled:bg-[rgb(16_18_12/0.85)] hover:not-disabled:border-[#EDEAE1]",
        "disabled:cursor-not-allowed disabled:opacity-30",
        className,
      )}
    >
      {children}
      <span className={vh}>{label}</span>
    </button>
  );
}

/**
 * Wraps a photo in a real button so it is reachable by keyboard and announced,
 * instead of a click handler bolted onto an image.
 */
export function PhotoButton({
  items,
  index,
  label,
  className,
  children,
}: {
  items: LightboxItem[];
  index: number;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const { open } = useLightbox();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => open(items, index)}
      className={cx("block w-full cursor-zoom-in border-0 bg-transparent p-0 leading-[0]", className)}
    >
      {children}
    </button>
  );
}

/**
 * Shared class recipes. Mobile is the base layer and every breakpoint below is
 * min-width, so the phone layout is what renders when nothing else matches.
 */

export const wrap =
  "mx-auto w-full max-w-[85rem] monitor:max-w-[90rem] widescreen:max-w-[100rem] " +
  "px-5 tablet:px-8 laptop:px-10 monitor:px-14 widescreen:px-20";

export const section = "py-16 tablet:py-20 laptop:py-24 monitor:py-28";

export const h2 =
  "text-[2rem] tablet:text-[2.4rem] laptop:text-[2.8rem] monitor:text-[3.2rem] leading-[1.08]";

export const lead =
  "mt-5 max-w-[58ch] text-muted text-base laptop:text-[1.05rem] monitor:text-[1.1rem]";

const btnBase =
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-edge " +
  "border text-sm font-semibold tracking-[0.02em] " +
  "transition-[background-color,color,border-color,transform] duration-200 active:translate-y-px";

export const btn = {
  gold: `${btnBase} border-accent bg-accent text-on-accent hover:border-accent-hi hover:bg-accent-hi`,
  ghost: `${btnBase} border-line bg-transparent text-fg hover:border-accent hover:text-accent-hi`,
  onPhoto:
    `${btnBase} bg-[rgb(var(--scrim)/0.5)] text-[#F2F0E8] border-white/40 ` +
    "backdrop-blur-[6px] hover:bg-[rgb(var(--scrim)/0.72)] hover:border-[#EDEAE1]",
  size: "px-5 py-[0.7rem]",
  sizeLg: "px-7 py-[0.95rem] text-[0.95rem]",
};

/** Square control used by every carousel and the lightbox. */
export const carBtn =
  "grid size-11 cursor-pointer place-items-center rounded-edge border border-line " +
  "transition-[border-color,color,opacity] duration-200 " +
  "hover:not-disabled:border-accent hover:not-disabled:text-accent-hi " +
  "disabled:cursor-not-allowed disabled:opacity-30";

export const carBtnOnPhoto =
  "grid size-11 cursor-pointer place-items-center rounded-edge border border-white/35 " +
  "bg-[rgb(var(--scrim)/0.5)] text-[#F2F0E8] backdrop-blur-[6px] " +
  "transition-[background-color,border-color,opacity] duration-200 " +
  "hover:not-disabled:bg-[rgb(var(--scrim)/0.75)] hover:not-disabled:border-[#EDEAE1] " +
  "disabled:cursor-not-allowed disabled:opacity-30";

export const fieldLabel =
  "text-[0.72rem] font-semibold uppercase tracking-[0.13em] text-muted";

export const picker =
  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-edge border border-line " +
  "bg-bg px-[0.9rem] py-[0.8rem] text-left text-[0.95rem] text-fg " +
  "transition-colors duration-200 hover:border-accent aria-expanded:border-accent";

export const vh =
  "absolute h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)] -m-px p-0";

export const popover =
  "absolute top-[calc(100%+0.5rem)] left-0 z-40 hidden rounded-edge border border-line " +
  "bg-surface p-4 shadow-[0_24px_60px_rgb(var(--scrim)/0.55)] data-[open=true]:block " +
  "max-tablet:fixed max-tablet:inset-x-0 max-tablet:top-auto max-tablet:bottom-0 " +
  "max-tablet:max-h-[82dvh] max-tablet:overflow-auto max-tablet:rounded-b-none max-tablet:p-5";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

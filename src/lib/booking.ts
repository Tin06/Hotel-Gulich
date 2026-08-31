import { BOOKING_LANG, type Lang } from "./i18n";
import { PROPERTY, type RoomId } from "./content";

export type BookingState = {
  checkin: string | null;
  checkout: string | null;
  adults: number;
  children: number;
  rooms: number;
  roomType: RoomId | "any";
  lang: Lang;
};

/**
 * Booking.com room ids for this property, read off its own listing. They let the
 * deeplink open on the right room row. If the owner reworks the rooms these
 * change; re-read them from a room row's `data-block-id`, taking the part before
 * the first underscore. A stale id costs nothing, the link just lands at the top.
 */
export const BOOKING_ROOM_ID: Record<RoomId, string> = {
  double: "112518704",
  twin: "112518718",
};

export type Adapter = "deeplink" | "iframe" | "api";

/**
 * The single integration point. `deeplink` hands the chosen dates to the
 * existing Booking.com listing, so the form is useful from day one. To move to a
 * real engine, mount its widget in the booking section and swap the adapter;
 * nothing else in the app has to change.
 */
export function bookingUrl(s: BookingState): string {
  const url = new URL(PROPERTY.bookingUrl);
  if (s.checkin) url.searchParams.set("checkin", s.checkin);
  if (s.checkout) url.searchParams.set("checkout", s.checkout);
  url.searchParams.set("group_adults", String(s.adults));
  url.searchParams.set("group_children", String(s.children));
  url.searchParams.set("no_rooms", String(s.rooms));
  url.searchParams.set("selected_currency", "EUR");
  url.searchParams.set("lang", BOOKING_LANG[s.lang]);
  if (s.roomType !== "any") url.hash = `RD${BOOKING_ROOM_ID[s.roomType]}`;
  return url.toString();
}

export function submitBooking(s: BookingState, adapter: Adapter = "deeplink") {
  if (adapter === "deeplink") {
    const url = bookingUrl(s);
    // `noopener` is deliberately NOT passed as a window feature: with it set,
    // window.open returns null even when the tab opened fine, which would make
    // the blocked-popup fallback below fire on every successful booking and
    // navigate this tab away too. Clearing `opener` on the returned window has
    // the same effect and leaves the return value meaningful.
    const opened = window.open(url, "_blank");
    if (opened) {
      opened.opener = null;
      return;
    }
    // Genuinely blocked — a popup blocker, or an in-app browser such as the
    // Instagram or Facebook webview. Navigating this tab is a worse experience
    // than a new one, but far better than the silent nothing the visitor would
    // otherwise get after pressing Book.
    window.location.href = url;
    return;
  }
  document
    .getElementById("booking-engine-mount")
    ?.scrollIntoView({ behavior: "smooth", block: "center" });
}

export const DAY = 86_400_000;

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const midnight = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

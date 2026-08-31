# Castello Gulich

Site for the boutique hotel Castello Gulich, Lindarska 13, 52440 Poreč-Parenzo.
Next.js App Router, React Server Components, Tailwind v4, TypeScript.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # three static pages, one per language
npm run verify     # screenshots + layout and contrast report, needs dev running
```

## Layout

```
src/
  app/[lang]/layout.tsx   html, metadata, hreflang, JSON-LD, lightbox provider
  app/[lang]/page.tsx     composes the sections, resolves every string server side
  app/globals.css         fonts, palette, design tokens, the few keyframes
  app/icon.svg            the castle mark as a favicon
  components/             one file per section
  lib/i18n.ts             all 114 strings in three languages, typed
  lib/content.ts          photos, rooms, grid cells, property facts
  lib/booking.ts          booking state and the Booking.com adapter
  lib/ui.ts               shared class recipes
  proxy.ts                sends / to a language the browser asked for
public/fonts/             EB Garamond and Archivo, latin + latin-ext
photos/source/            full size originals, gitignored
legacy/                   the single-file build this replaced, kept for reference
```

## Breakpoints

Mobile is the base layer. Everything else is min-width, so the phone layout is
what renders when nothing matches. The defaults (`sm`, `md`, `lg`) are cleared in
`globals.css` so nothing can quietly fall back to a name that is not in the set.

| Name | From | What changes |
|---|---|---|
| mobile | 0 | one column throughout, burger menu, booking fields stacked, room card stacked, grid single column |
| tablet | 768px | booking in two columns, house grid in two, language switch enters the bar, quote row goes three across |
| laptop | 1024px | nav links replace the burger, booking is one row of four plus the button, room card splits photo and detail, house grid takes its full asymmetric shape, facts go four across |
| monitor | 1440px | taller bar, larger display type, wider container |
| widescreen | 1920px | container opens to 100rem with more side air |

`npm run verify` asserts the expected column counts at all five widths, so a
layout regression fails the report rather than waiting to be noticed.

## Languages

English, Croatian and German at `/en`, `/hr`, `/de`, each statically rendered.
`proxy.ts` reads `Accept-Language` on `/` and redirects. Every language is a real
URL with its own canonical and hreflang set, and the switch in the bar is a set of
plain links, so it works without script and can be shared and indexed.

Strings live in `lib/i18n.ts`. `Key` is derived from the English table, so a
missing Croatian or German entry is a compile error. Strings are resolved on the
server and handed to the interactive islands as plain props: the dictionary never
reaches the browser.

## Images

`next/image` with static imports, so width, height and the blur placeholder come
from the file itself and AVIF or WebP is served per request. No pre-built variant
folder to keep in sync. Sources live in `photos/source/`; `scripts/fetch-images.sh`
re-downloads the Booking.com set if needed.

## Connecting a real booking engine

The date picker, guest stepper and room-type picker are real. What happens on
submit is one function in `lib/booking.ts`:

```ts
submitBooking(state, adapter)   // 'deeplink' (default) | 'iframe' | 'api'
```

`deeplink` opens the existing Booking.com listing with the dates, party and room
type prefilled, so the form earns its keep from day one. To move to a direct
engine, mount its widget in `#booking-engine-mount` and switch the adapter.

Room ids for the deeplink are in `BOOKING_ROOM_ID`. They were read off the
property's own listing, where the twelve rooms are ten Doubles and two Twins. If
the owner reworks the rooms these change; re-read them from a room row's
`data-block-id`, taking the part before the first underscore. A stale id costs
nothing, the link just lands at the top of the listing.

## Lightbox

Clicking any content photograph opens it full size with its caption in the
bottom-left corner of the image itself. Four groups: one per room gallery, one
for the house and garden grid, one for the three about photographs. A native
`<dialog>` opened with `showModal()`, so the focus trap, Escape and the inert
background come from the browser; arrow keys, swipe and a backdrop click are
added on top.

## Copy and images the owner supplied

The hero is the old town at sunset. The about section uses the šterna at dusk and
lavender against the house wall. The about text is the owner's own, used as
written, with one correction: `Castello Gulich više od kuće za odmor` was missing
its verb and now reads `Castello Gulich je više od kuće za odmor`.

That copy contains four en-dashes. Everywhere else the dash is banned, because a
stray em-dash is the clearest sign of machine-written marketing copy. Here it is
ordinary Croatian punctuation in text the owner wrote, so it stays. `npm run
verify` reports the count and the exact lines, so a new one cannot slip in.

## Facts used on the page

All from the property's Booking.com listing, nothing invented: 12 rooms, rating
8.8 from 244 reviews, 3 km to the centre of Poreč, free private parking, shared
kitchen, dining room with fireplace and exposed beams, terrace, garden, barbecue,
no pets. Guest quotes are verbatim, trimmed only from the end. The castle mark and
the wordmark are redrawn from the property's printed breakfast card.

## Still needed from the owner

1. Telephone number and e-mail address. `Footer.tsx` has a marked gap.
2. Confirmation that check-in 15:30 and check-out 10:00 are still correct.
3. Whether a third room type exists. Booking.com lists only Double and Twin for
   twelve rooms. A third one is one entry in `ROOMS`, its `room3.*` keys, and its
   id in `BOOKING_ROOM_ID`.
4. Written confirmation of distribution rights to the photographs outside
   Booking.com.
5. The real domain. `PROPERTY.site` is a placeholder used by canonical, hreflang,
   Open Graph and JSON-LD. Note that `castellogulich.com` is a third-party
   affiliate site, not the property.

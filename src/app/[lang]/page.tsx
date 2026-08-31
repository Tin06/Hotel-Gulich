import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { BookingBar } from "@/components/BookingBar";
import { About } from "@/components/About";
import { Rooms, type RoomView } from "@/components/Rooms";
import { House } from "@/components/House";
import { Reviews } from "@/components/Reviews";
import { Closing } from "@/components/Closing";
import { Footer } from "@/components/Footer";
import { AMENITY_KEYS, ROOMS } from "@/lib/content";
import { isLang, makeT } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = makeT(lang);

  // strings are resolved on the server and handed to the interactive islands, so
  // the dictionary itself never ships to the browser
  const rooms: RoomView[] = ROOMS.map((r) => ({
    id: r.id,
    name: t(r.nameKey),
    meta: t(r.metaKey),
    body: t(r.bodyKey),
    photos: r.photos.map((p) => ({ src: p.src, alt: t(p.altKey) })),
  }));

  return (
    <>
      <Nav
        lang={lang}
        s={{
          rooms: t("nav.rooms"),
          house: t("nav.house"),
          reviews: t("nav.reviews"),
          contact: t("nav.contact"),
          book: t("cta.book"),
          menu: t("a11y.menu"),
          close: t("a11y.close"),
        }}
      />

      <main id="main">
        <Hero lang={lang} />

        <BookingBar
          lang={lang}
          s={{
            title: t("bk.title"),
            checkin: t("bk.checkin"),
            checkout: t("bk.checkout"),
            guests: t("bk.guests"),
            roomtype: t("bk.roomtype"),
            pick: t("bk.pick"),
            caltitle: t("bk.caltitle"),
            clear: t("bk.clear"),
            prevmonth: t("bk.prevmonth"),
            nextmonth: t("bk.nextmonth"),
            adults: t("bk.adults"),
            children: t("bk.children"),
            rooms: t("bk.rooms"),
            less: t("bk.less"),
            more: t("bk.more"),
            errDates: t("bk.err_dates"),
            errOrder: t("bk.err_order"),
            hintIn: t("bk.hint_in"),
            hintOut: t("bk.hint_out"),
            note: t("bk.note"),
            sending: t("bk.sending"),
            book: t("cta.book"),
            anyroom: t("bk.anyroom"),
            anyroomSub: t("bk.anyroom_s"),
            doubleName: t("room1.name"),
            doubleMeta: t("room1.meta"),
            twinName: t("room2.name"),
            twinMeta: t("room2.meta"),
          }}
        />

        <About lang={lang} />

        <Rooms
          rooms={rooms}
          s={{
            heading: t("rooms.h2"),
            lead: t("rooms.lead"),
            prev: t("rooms.prev"),
            next: t("rooms.next"),
            photoPrev: t("rooms.photoPrev"),
            photoNext: t("rooms.photoNext"),
            zoom: t("lb.zoom"),
            book: t("cta.book"),
            amenities: AMENITY_KEYS.map(t),
          }}
        />

        <House lang={lang} />
        <Reviews lang={lang} />
        <Closing lang={lang} />
      </main>

      <Footer lang={lang} />
    </>
  );
}

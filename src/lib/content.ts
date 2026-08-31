import type { StaticImageData } from "next/image";
import type { Key } from "./i18n";

import porec from "@/assets/photos/porec.jpg";
import houseFacade from "@/assets/photos/house-facade.jpg";
import wellNew from "@/assets/photos/well-new.jpg";
import outdoor from "@/assets/photos/outdoor.jpg";
import diningHall from "@/assets/photos/dining-hall.jpg";
import breakfast from "@/assets/photos/breakfast.jpg";
import terrace from "@/assets/photos/terrace.jpg";
import gardenGazebo from "@/assets/photos/garden-gazebo.jpg";
import lounge from "@/assets/photos/lounge.jpg";
import double01 from "@/assets/photos/double-01.jpg";
import double02 from "@/assets/photos/double-02.jpg";
import double03 from "@/assets/photos/double-03.jpg";
import double04 from "@/assets/photos/double-04.jpg";
import double05 from "@/assets/photos/double-05.jpg";
import twin01 from "@/assets/photos/twin-01.jpg";
import twin02 from "@/assets/photos/twin-02.jpg";
import twin03 from "@/assets/photos/twin-03.jpg";
import twin04 from "@/assets/photos/twin-04.jpg";
import twin05 from "@/assets/photos/twin-05.jpg";

export type Photo = { src: StaticImageData; altKey: Key };

export const HERO: Photo = { src: porec, altKey: "alt.hero" };

export const ABOUT_PHOTOS: Photo[] = [
  { src: houseFacade, altKey: "alt.house" },
  { src: wellNew, altKey: "alt.wellnew" },
  { src: outdoor, altKey: "alt.outdoor" },
];

/**
 * Both halves are translation keys. The value is not locale-neutral: "1700s"
 * has to become "18. st." in Croatian and "1700er" in German, the same way the
 * label beside it does.
 */
export const FACTS: { valueKey: Key; key: Key }[] = [
  { valueKey: "about.f1v", key: "about.f1" },
  { valueKey: "about.f2v", key: "about.f2" },
  { valueKey: "about.f3v", key: "about.f3" },
  { valueKey: "about.f4v", key: "about.f4" },
];

export type RoomId = "double" | "twin";

export type Room = {
  id: RoomId;
  nameKey: Key;
  metaKey: Key;
  bodyKey: Key;
  photos: Photo[];
};

/** Adding a third room type is one more entry here plus its room3.* keys. */
export const ROOMS: Room[] = [
  {
    id: "double",
    nameKey: "room1.name",
    metaKey: "room1.meta",
    bodyKey: "room1.body",
    photos: [
      { src: double01, altKey: "alt.d1" },
      { src: double02, altKey: "alt.d2" },
      { src: double03, altKey: "alt.d3" },
      { src: double04, altKey: "alt.d4" },
      { src: double05, altKey: "alt.d5" },
    ],
  },
  {
    id: "twin",
    nameKey: "room2.name",
    metaKey: "room2.meta",
    bodyKey: "room2.body",
    photos: [
      { src: twin01, altKey: "alt.t1" },
      { src: twin02, altKey: "alt.t2" },
      { src: twin03, altKey: "alt.t3" },
      { src: twin04, altKey: "alt.t4" },
      { src: twin05, altKey: "alt.t5" },
    ],
  },
];

export const AMENITY_KEYS: Key[] = [
  "amen.ac",
  "amen.bath",
  "amen.desk",
  "amen.tv",
  "amen.wifi",
];

/**
 * The house and garden grid. `area` is the desktop placement; below laptop the
 * cells simply stack in this order, so the order here is the reading order.
 */
export const HOUSE_CELLS: {
  photo: Photo;
  titleKey: Key;
  bodyKey: Key;
  area: string;
  sizes: string;
}[] = [
  {
    photo: { src: diningHall, altKey: "alt.dining" },
    titleKey: "house.c1t",
    bodyKey: "house.c1b",
    area: "laptop:[grid-area:1/1/3/3]",
    sizes: "(min-width:64rem) 50vw, 100vw",
  },
  {
    photo: { src: breakfast, altKey: "alt.breakfast" },
    titleKey: "house.c2t",
    bodyKey: "house.c2b",
    area: "laptop:[grid-area:1/3/2/5]",
    sizes: "(min-width:64rem) 50vw, 100vw",
  },
  {
    photo: { src: terrace, altKey: "alt.terrace" },
    titleKey: "house.c3t",
    bodyKey: "house.c3b",
    area: "laptop:[grid-area:2/3/3/4]",
    sizes: "(min-width:64rem) 25vw, 100vw",
  },
  {
    photo: { src: gardenGazebo, altKey: "alt.garden" },
    titleKey: "house.c4t",
    bodyKey: "house.c4b",
    area: "laptop:[grid-area:2/4/3/5]",
    sizes: "(min-width:64rem) 25vw, 100vw",
  },
  {
    photo: { src: lounge, altKey: "alt.lounge" },
    titleKey: "house.c5t",
    bodyKey: "house.c5b",
    area: "laptop:[grid-area:3/1/4/5]",
    sizes: "100vw",
  },
];

export const REVIEWS: { quoteKey: Key; byKey: Key }[] = [
  { quoteKey: "rev.q1", byKey: "rev.a1" },
  { quoteKey: "rev.q2", byKey: "rev.a2" },
  { quoteKey: "rev.q3", byKey: "rev.a3" },
];

export const PROPERTY = {
  name: "Castello Gulich",
  street: "Lindarska 13",
  postal: "52440",
  city: "Poreč-Parenzo",
  region: "Istria",
  country: "HR",
  lat: 45.2449749,
  lon: 13.6204076,
  rating: 8.8,
  reviewCount: 244,
  rooms: 12,
  checkin: "15:30",
  checkout: "10:00",
  bookingUrl: "https://www.booking.com/hotel/hr/castello-gulici-porec.html",
  site: "https://castellogulich.hr",
} as const;

export const MAP_URL = `https://www.openstreetmap.org/?mlat=${PROPERTY.lat}&mlon=${PROPERTY.lon}#map=17/${PROPERTY.lat}/${PROPERTY.lon}`;

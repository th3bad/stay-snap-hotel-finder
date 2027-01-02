/** Hotel settings staff control from the dashboard: stop sales, special offers and site options. */
import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const optionalDate = date.or(z.literal(""));
const text = z.string().trim().max(600);
const words = z.object({ en: text, fr: text, ar: text });
const rooms = z.array(z.string().max(60)).max(100); // empty means every room

export const stopSaleSchema = z
  .object({ id: z.string().max(60), from: date, to: date, rooms, note: text })
  .refine((v) => v.to >= v.from, { message: "Last night must not be before the first night" });

export const offerSchema = z
  .object({
    id: z.string().max(60),
    name: words,
    percent: z.number().gt(0).max(90),
    stayFrom: date,
    stayTo: date,
    bookFrom: optionalDate,
    bookTo: optionalDate,
    rooms,
    boards: z.array(z.enum(["DP", "ALL_INCLUSIVE_SOFT"])), // empty means both
    minNights: z.number().int().min(1).max(60),
    active: z.boolean(),
  })
  .refine((v) => v.stayTo >= v.stayFrom, { message: "Stay period ends before it starts" });

export const siteSchema = z.object({
  bookingOpen: z.boolean(),
  announcement: words,
  announcementActive: z.boolean(),
  heroTagline: words,
  heroSubtitle: words,
  showExperiences: z.boolean(),
  showSpa: z.boolean(),
  showGallery: z.boolean(),
});

export const settingsSchema = z.object({
  /** Number of physical rooms per room type, for occupancy. Staff only. */
  inventory: z.record(z.string().max(60), z.number().int().min(0).max(500)).default({}),
  stopSales: z.array(stopSaleSchema).max(200),
  offers: z.array(offerSchema).max(100),
  site: siteSchema,
});

export type StopSale = z.infer<typeof stopSaleSchema>;
export type Offer = z.infer<typeof offerSchema>;
export type SiteOptions = z.infer<typeof siteSchema>;
export type HotelSettings = z.infer<typeof settingsSchema>;

const blank = { en: "", fr: "", ar: "" };
export const defaultSettings: HotelSettings = {
  stopSales: [],
  inventory: {},
  offers: [],
  site: {
    bookingOpen: true,
    announcement: blank,
    announcementActive: false,
    heroTagline: blank,
    heroSubtitle: blank,
    showExperiences: true,
    showSpa: true,
    showGallery: true,
  },
};

export function parseSettings(value: unknown): HotelSettings {
  const result = settingsSchema.safeParse(value);
  return result.success ? result.data : defaultSettings;
}

/** The first stop sale that closes any night of the stay. The departure day is not a night. */
export function stoppedBy(sales: StopSale[], room: string, arrival: string, departure: string) {
  if (!arrival || !departure || departure <= arrival) return undefined;
  return sales.find(
    (s) =>
      (s.rooms.length === 0 || s.rooms.includes(room)) && arrival <= s.to && departure > s.from,
  );
}

export type OfferStay = {
  night: string;
  room: string;
  board: "DP" | "ALL_INCLUSIVE_SOFT";
  nights: number;
  bookedOn: string;
};

/** Offers do not add up: the guest gets the highest percentage that applies to the night. */
export function bestOffer(offers: Offer[], stay: OfferStay) {
  return offers
    .filter(
      (o) =>
        o.active &&
        stay.night >= o.stayFrom &&
        stay.night <= o.stayTo &&
        (!o.bookFrom || stay.bookedOn >= o.bookFrom) &&
        (!o.bookTo || stay.bookedOn <= o.bookTo) &&
        (o.rooms.length === 0 || o.rooms.includes(stay.room)) &&
        (o.boards.length === 0 || o.boards.includes(stay.board)) &&
        stay.nights >= o.minNights,
    )
    .sort((a, b) => b.percent - a.percent)[0];
}

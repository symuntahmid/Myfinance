/* The cover picture at the top of Home and Budget.
   Users cannot change it. The app owner changes it here, on special days.

   HOW TO CHANGE IT
   1. Put the picture in the  public/covers  folder (a wide JPG, about 1200 x 600).
   2. Add a line to SPECIAL_COVERS below with the dates it should show.
   3. Run git push. Everyone sees it after they reload the app.

   Dates are written year-month-day. Use the same date twice for a single day.
   The cover goes back to DEFAULT_COVER by itself when the dates end.
   If no picture is set, the header stays plain green. */

export type SpecialCover = {
  from: string; // first day it shows, like "2026-12-16"
  to: string; // last day it shows
  image: string; // like "/covers/victory-day.jpg"
  note?: string; // only for you, to remember what it is
};

// Shown on every normal day. Use null for plain green.
export const DEFAULT_COVER: string | null = null;

// Examples (remove the // and add the picture to public/covers to use one):
export const SPECIAL_COVERS: SpecialCover[] = [
  // { from: "2026-12-16", to: "2026-12-16", image: "/covers/victory-day.jpg", note: "Victory Day" },
  // { from: "2027-02-21", to: "2027-02-21", image: "/covers/language-day.jpg", note: "Language Day" },
  // { from: "2027-03-26", to: "2027-03-26", image: "/covers/independence-day.jpg", note: "Independence Day" },
  // { from: "2027-04-14", to: "2027-04-14", image: "/covers/boishakh.jpg", note: "Pohela Boishakh" },
];

function localDay(date = new Date()): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${m}-${d}`;
}

export function activeCover(date = new Date()): string | null {
  const today = localDay(date);
  const special = SPECIAL_COVERS.find((c) => today >= c.from && today <= c.to);

  return special?.image ?? DEFAULT_COVER;
}

/* The banner picture on the Budget page. Unlike the cover, it keeps its own
   text and logo, so it sits in its own card and not behind the title.
   It works the same way: a normal picture, and special pictures for special days. */

export const DEFAULT_BANNER: string | null = "/covers/budget-banner.jpg";

export const SPECIAL_BANNERS: SpecialCover[] = [
  // { from: "2026-12-16", to: "2026-12-16", image: "/covers/victory-day-banner.jpg", note: "Victory Day" },
];

export function activeBanner(date = new Date()): string | null {
  const today = localDay(date);
  const special = SPECIAL_BANNERS.find((c) => today >= c.from && today <= c.to);

  return special?.image ?? DEFAULT_BANNER;
}

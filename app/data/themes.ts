/* Colour themes. The colours themselves live in app/globals.css
   (html[data-accent="..."]); this file only lists the names and swatches. */

export const ACCENT_KEY = "myfinance-accent";

export type Accent = "forest" | "ocean" | "royal" | "sunset" | "rose";

export const ACCENTS: { id: Accent; en: string; bn: string; swatch: [string, string] }[] = [
  { id: "forest", en: "Forest", bn: "সবুজ", swatch: ["#0B7F66", "#0B2A3F"] },
  { id: "ocean", en: "Ocean", bn: "নীল", swatch: ["#1D63C9", "#0A1F44"] },
  { id: "royal", en: "Royal", bn: "বেগুনি", swatch: ["#6D3FC2", "#24104A"] },
  { id: "sunset", en: "Sunset", bn: "কমলা", swatch: ["#C2410C", "#3B1405"] },
  { id: "rose", en: "Rose", bn: "গোলাপি", swatch: ["#C2185B", "#3D0A24"] },
];

export function isAccent(value: unknown): value is Accent {
  return ACCENTS.some((item) => item.id === value);
}

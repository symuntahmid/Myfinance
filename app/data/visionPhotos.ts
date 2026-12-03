/* The person's own dream pictures (a home, a car, Hajj, a business).
   They are shrunk and kept on the phone only. */

export const VISION_PHOTOS_KEY = "myfinance-vision-photos";
export const MAX_PHOTOS = 5;

export type VisionPhoto = { id: string; src: string; caption: string };

export function getPhotos(): VisionPhoto[] {
  if (typeof window === "undefined") return [];

  try {
    const parsed = JSON.parse(localStorage.getItem(VISION_PHOTOS_KEY) ?? "[]");

    return Array.isArray(parsed)
      ? parsed.filter((p) => p && typeof p.src === "string" && typeof p.id === "string")
      : [];
  } catch {
    return [];
  }
}

function save(photos: VisionPhoto[]): boolean {
  try {
    localStorage.setItem(VISION_PHOTOS_KEY, JSON.stringify(photos));
    window.dispatchEvent(new Event("visionUpdated"));

    return true;
  } catch {
    return false; // the phone has no room left
  }
}

function shrink(file: File, max = 1100): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const scale = Math.min(1, max / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");

      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("no canvas"));

        return;
      }

      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };

    image.src = url;
  });
}

export async function addPhoto(file: File): Promise<"ok" | "full" | "failed"> {
  const photos = getPhotos();

  if (photos.length >= MAX_PHOTOS) return "full";

  try {
    const src = await shrink(file);

    return save([...photos, { id: String(Date.now()), src, caption: "" }]) ? "ok" : "full";
  } catch {
    return "failed";
  }
}

export function removePhoto(id: string) {
  save(getPhotos().filter((p) => p.id !== id));
}

export function setCaption(id: string, caption: string) {
  save(getPhotos().map((p) => (p.id === id ? { ...p, caption: caption.slice(0, 60) } : p)));
}

/* "2027" from October on, because that is the year people start planning. */
export function manifestYear(now: Date = new Date()): number {
  return now.getFullYear() + (now.getMonth() >= 9 ? 1 : 0);
}

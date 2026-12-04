/* Makes a phone-sized picture and shares it (or saves it when the browser cannot share). */

const GOLD = "#D9B76A";
const SERIF = "Georgia, 'Times New Roman', serif";

export async function milestoneCard(options: {
  title: string; // "I reached ৳ 5 lakh"
  line: string; // a short second line
  year: string;
  photo?: string;
}): Promise<Blob | null> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");

  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");

  if (!ctx) return null;

  ctx.fillStyle = "#08261D";
  ctx.fillRect(0, 0, W, H);

  if (options.photo) {
    const image = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = options.photo as string;
    });

    if (image) {
      const scale = Math.max(W / image.width, H / image.height);

      ctx.drawImage(image, (W - image.width * scale) / 2, (H - image.height * scale) / 2, image.width * scale, image.height * scale);
    }
  }

  const shade = ctx.createLinearGradient(0, 0, 0, H);

  shade.addColorStop(0, "rgba(4,20,15,0.7)");
  shade.addColorStop(0.5, "rgba(4,20,15,0.25)");
  shade.addColorStop(1, "rgba(4,20,15,0.9)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = GOLD;
  ctx.textAlign = "left";
  ctx.font = `600 150px ${SERIF}`;
  ctx.fillText(options.year, 90, 420);

  ctx.font = `500 62px ${SERIF}`;
  ctx.letterSpacing = "18px";
  ctx.fillText("MANIFEST", 94, 510);
  ctx.letterSpacing = "0px";

  const wrap = (text: string, y: number, size: number, color: string, style = "") => {
    ctx.fillStyle = color;
    ctx.font = `${style} 600 ${size}px ${SERIF}`;

    let line = "";
    let top = y;

    text.split(" ").forEach((word) => {
      const test = line ? `${line} ${word}` : word;

      if (ctx.measureText(test).width > W - 180 && line) {
        ctx.fillText(line, 90, top);
        line = word;
        top += size * 1.25;
      } else {
        line = test;
      }
    });

    ctx.fillText(line, 90, top);
  };

  wrap(options.title, H - 420, 104, GOLD);
  wrap(options.line, H - 200, 52, "rgba(255,255,255,0.9)", "italic");

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

export async function shareOrSave(blob: Blob, name: string, text: string): Promise<"shared" | "saved"> {
  const file = new File([blob], name, { type: "image/png" });

  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text });

      return "shared";
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "shared";
  }

  const link = document.createElement("a");

  link.download = name;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);

  return "saved";
}

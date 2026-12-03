"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eye, EyeOff, ImagePlus, Pencil, Share2, Trash2 } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { clarity } from "@/app/data/dreamRoad";
import { saveVision, sayAmount } from "@/app/data/vision";
import {
  addPhoto,
  getPhotos,
  manifestYear,
  MAX_PHOTOS,
  removePhoto,
  setCaption,
  type VisionPhoto,
} from "@/app/data/visionPhotos";

/* The cinematic board: the person's own dream pictures, dark and calm,
   with the year in gold. Seeing it every day is the point. */

const SERIF = "var(--font-tiro), Georgia, 'Times New Roman', serif";
const GOLD = "#D9B76A";

const TEXT = {
  en: {
    word: "MANIFEST",
    add: "Add picture",
    wallpaper: "Save as wallpaper",
    change: "Change dream",
    hide: "Hide numbers",
    show: "Show numbers",
    share: "Share",
    shareText: "My {y} manifest. Built with MyFinance.",
    shared: "Picture saved. Attach it to your post.",
    remove: "Remove picture",
    empty: "Add a picture of your dream",
    emptyHint: "A home, a car, Hajj, a business. Your own picture, kept on this phone.",
    caption: "Name this picture",
    full: "You can keep up to 5 pictures. Remove one to add another.",
    failed: "That picture could not be opened. Try another.",
    space: "This phone has no room left for pictures.",
    youAreAt: "You are at",
    clearer: "The picture gets clearer as you grow.",
    note: "I am becoming",
  },
  bn: {
    word: "MANIFEST",
    add: "ছবি যোগ করুন",
    wallpaper: "ওয়ালপেপার সেভ করুন",
    change: "স্বপ্ন বদলান",
    hide: "সংখ্যা লুকান",
    show: "সংখ্যা দেখান",
    share: "শেয়ার করুন",
    shareText: "আমার {y} ম্যানিফেস্ট। MyFinance দিয়ে তৈরি।",
    shared: "ছবি সেভ হয়েছে। পোস্টে যুক্ত করুন।",
    remove: "ছবি সরান",
    empty: "আপনার স্বপ্নের একটি ছবি যোগ করুন",
    emptyHint: "বাড়ি, গাড়ি, হজ, ব্যবসা। আপনার নিজের ছবি, শুধু এই ফোনেই থাকবে।",
    caption: "ছবির একটা নাম দিন",
    full: "সর্বোচ্চ ৫টি ছবি রাখা যায়। নতুন দিতে একটি সরান।",
    failed: "ছবিটি খোলা গেল না। অন্য একটি চেষ্টা করুন।",
    space: "ফোনে ছবির জন্য আর জায়গা নেই।",
    youAreAt: "আপনি এখন",
    clearer: "আপনি যত এগোবেন, ছবি তত পরিষ্কার হবে।",
    note: "আমি হয়ে উঠছি",
  },
} as const;

type Props = {
  dream: number;
  worth: number;
  identity: string;
  hidden: boolean;
  onChange: () => void;
};

export default function ManifestBoard({ dream, worth, identity, hidden, onChange }: Props) {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const loc = lang === "bn" ? "bn-BD" : "en-US";

  const [photos, setPhotos] = useState<VisionPhoto[]>([]);
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = () => setPhotos(getPhotos());
    const timer = setTimeout(load, 0);

    window.addEventListener("visionUpdated", load);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("visionUpdated", load);
    };
  }, []);

  // Gentle slideshow, only when motion is welcome.
  useEffect(() => {
    if (photos.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => setIndex((i) => (i + 1) % photos.length), 6000);

    return () => clearInterval(timer);
  }, [photos.length]);

  const current = photos[Math.min(index, Math.max(photos.length - 1, 0))];
  const year = manifestYear().toLocaleString(loc, { useGrouping: false });
  const percent = Math.min(100, (worth / dream) * 100);
  const clear = clarity(worth, dream);

  const onFile = async (file: File | undefined) => {
    if (!file) return;

    const result = await addPhoto(file);

    setMessage(result === "ok" ? "" : result === "full" ? x.full : x.failed);

    if (result === "full" && photos.length < MAX_PHOTOS) setMessage(x.space);
    if (result === "ok") setIndex(photos.length);
  };

  const dreamText = hidden ? "৳ ••••••" : `৳ ${sayAmount(dream, lang)}`;

  /* Draws the board as a phone-sized picture. Hidden numbers stay hidden. */
  const render = (): Promise<Blob | null> => new Promise((resolve) => {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement("canvas");

    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      resolve(null);

      return;
    }

    const finish = (image?: HTMLImageElement) => {
      ctx.fillStyle = "#08261D";
      ctx.fillRect(0, 0, W, H);

      if (image) {
        const scale = Math.max(W / image.width, H / image.height);
        const w = image.width * scale;
        const h = image.height * scale;

        ctx.drawImage(image, (W - w) / 2, (H - h) / 2, w, h);
      }

      const shade = ctx.createLinearGradient(0, 0, 0, H);

      shade.addColorStop(0, "rgba(4,20,15,0.65)");
      shade.addColorStop(0.45, "rgba(4,20,15,0.05)");
      shade.addColorStop(1, "rgba(4,20,15,0.85)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = GOLD;
      ctx.textAlign = "left";
      ctx.font = `600 150px ${SERIF.replace(/var\(--font-tiro\), /, "")}`;
      ctx.fillText(year, 90, 420);

      ctx.font = `500 62px ${SERIF.replace(/var\(--font-tiro\), /, "")}`;
      ctx.letterSpacing = "18px";
      ctx.fillText(x.word, 94, 510);
      ctx.letterSpacing = "0px";

      ctx.font = `600 120px ${SERIF.replace(/var\(--font-tiro\), /, "")}`;
      ctx.fillText(dreamText, 90, H - 300);

      if (identity) {
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = `italic 400 54px ${SERIF.replace(/var\(--font-tiro\), /, "")}`;

        const words = identity.split(" ");
        let line = "";
        let y = H - 200;

        for (const word of words) {
          const test = line ? `${line} ${word}` : word;

          if (ctx.measureText(test).width > W - 180 && line) {
            ctx.fillText(line, 90, y);
            line = word;
            y += 70;
          } else {
            line = test;
          }
        }

        ctx.fillText(line, 90, y);
      }

      canvas.toBlob((blob) => resolve(blob), "image/png");
    };

    if (!current) {
      finish();

      return;
    }

    const image = new Image();

    image.onload = () => finish(image);
    image.onerror = () => finish();
    image.src = current.src;
  });

  const download = (blob: Blob) => {
    const link = document.createElement("a");

    link.download = `myfinance-manifest-${year}.png`;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  };

  const saveWallpaper = async () => {
    const blob = await render();

    if (blob) download(blob);
  };

  const shareBoard = async () => {
    const blob = await render();

    if (!blob) return;

    const file = new File([blob], `myfinance-manifest-${year}.png`, { type: "image/png" });
    const text = x.shareText.replace("{y}", year);

    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });

        return;
      }
    } catch (error) {
      // Closing the share sheet is fine. Any other failure falls through to saving the picture.
      if (error instanceof DOMException && error.name === "AbortError") return;
    }

    download(blob);
    setMessage(x.shared);
  };

  const pill =
    "flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-bold active:scale-95";

  return (
    <div>
      <section
        className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#08261D]"
        aria-label={`${year} ${x.word}`}
      >
        {/* Pictures, softly crossfading */}

        {photos.map((photo, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photo.id}
            src={photo.src}
            alt={photo.caption}
            style={{ filter: `blur(${((1 - clear) * 7).toFixed(1)}px) brightness(${(0.6 + clear * 0.4).toFixed(2)})`, transform: "scale(1.08)" }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ${
              i === Math.min(index, photos.length - 1) ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        {/* Empty: a quiet night scene that invites the first picture */}

        {photos.length === 0 && (
          <>
            <svg
              viewBox="0 0 400 500"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="mb-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#04140F" />
                  <stop offset="0.6" stopColor="#0B3B2E" />
                  <stop offset="1" stopColor="#12493A" />
                </linearGradient>
              </defs>
              <rect width="400" height="500" fill="url(#mb-sky)" />
              {[[60, 80], [120, 140], [250, 60], [330, 120], [300, 200], [90, 220]].map(([cx, cy]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" fill={GOLD} opacity="0.7" />
              ))}
              <path d="M0 360 L70 290 L130 340 L210 250 L290 330 L340 290 L400 350 L400 500 L0 500Z" fill="#06241B" />
              <path d="M0 420 L90 370 L170 410 L260 355 L400 415 L400 500 L0 500Z" fill="#04180F" />
            </svg>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute inset-x-6 top-[42%] -translate-y-1/2 text-center"
            >
              <span
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#D9B76A]/60 text-[#D9B76A]"
              >
                <ImagePlus size={24} aria-hidden="true" />
              </span>
              <span className="mt-3 block text-base font-semibold text-white">{x.empty}</span>
              <span className="mt-1 block text-xs leading-relaxed text-white/70">{x.emptyHint}</span>
            </button>
          </>
        )}

        {/* Shade so the gold stays readable on any picture */}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04140F]/70 via-transparent to-[#04140F]/90" />

        {/* Year */}

        <div className="pointer-events-none absolute left-5 top-5">
          <p
            className="text-5xl font-semibold leading-none"
            style={{ color: GOLD, fontFamily: SERIF }}
          >
            {year}
          </p>

          <p
            className="mt-2 text-sm font-medium tracking-[0.32em]"
            style={{ color: GOLD, fontFamily: SERIF }}
          >
            {x.word}
          </p>
        </div>

        {/* Dream */}

        <div className="pointer-events-none absolute inset-x-5 bottom-5">
          {current?.caption && (
            <p className="mb-2 text-xs font-medium text-white/75">{current.caption}</p>
          )}

          <p
            className="text-4xl font-semibold leading-tight"
            style={{ color: GOLD, fontFamily: SERIF }}
          >
            {dreamText}
          </p>

          <div className="mt-2 h-px w-full bg-white/20">
            <div
              className="h-px"
              style={{ width: `${Math.max(1.5, percent)}%`, background: GOLD, height: 2, marginTop: -0.5 }}
            />
          </div>

          {!hidden && (
            <p className="mt-2 text-xs text-white/70">
              {x.youAreAt} ৳ {worth.toLocaleString(loc)}
            </p>
          )}

          {photos.length > 0 && clear < 1 && (
            <p className="mt-1 text-[11px] text-white/60">{x.clearer}</p>
          )}

          {identity && (
            <p
              className="mt-2 text-base italic leading-snug text-white/90"
              style={{ fontFamily: SERIF }}
            >
              {identity}
            </p>
          )}
        </div>

        {photos.length > 1 && (
          <div className="absolute right-5 top-6 flex gap-1.5">
            {photos.map((photo, i) => (
              <button
                key={photo.id}
                type="button"
                aria-label={`${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === Math.min(index, photos.length - 1) ? "w-5 bg-[#D9B76A]" : "w-1.5 bg-white/40"
                }`}
              />
            ))}
          </div>
        )}
      </section>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => fileRef.current?.click()} className={pill}>
          <ImagePlus size={14} aria-hidden="true" />
          {x.add}
        </button>

        <button type="button" onClick={shareBoard} className={pill}>
          <Share2 size={14} aria-hidden="true" />
          {x.share}
        </button>

        <button
          type="button"
          onClick={() => saveVision({ hideNumbers: !hidden })}
          aria-pressed={hidden}
          className={pill}
        >
          {hidden ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
          {hidden ? x.show : x.hide}
        </button>

        <button type="button" onClick={saveWallpaper} className={pill}>
          <Download size={14} aria-hidden="true" />
          {x.wallpaper}
        </button>

        <button type="button" onClick={onChange} className={pill}>
          <Pencil size={14} aria-hidden="true" />
          {x.change}
        </button>

        {current && (
          <button type="button" onClick={() => removePhoto(current.id)} className={pill}>
            <Trash2 size={14} aria-hidden="true" />
            {x.remove}
          </button>
        )}
      </div>

      {current && (
        <input
          key={current.id}
          defaultValue={current.caption}
          maxLength={60}
          placeholder={x.caption}
          onBlur={(e) => setCaption(current.id, e.target.value.trim())}
          className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-sm outline-none focus:border-[var(--primary)]"
        />
      )}

      {message && (
        <p role="status" className="mt-2 text-xs font-medium text-[var(--muted)]">
          {message}
        </p>
      )}
    </div>
  );
}

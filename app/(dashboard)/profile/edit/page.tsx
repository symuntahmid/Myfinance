"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, User } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { getProfile, updateProfile } from "@/app/data/profile";
import { fileToAvatar } from "@/app/utils/imageResize";

/* Edit profile: just a photo and the name the app should call you. */

const TEXT = {
  en: {
    title: "Edit profile",
    photo: "Change photo",
    remove: "Remove photo",
    name: "What should we call you?",
    placeholder: "Your name",
    save: "Save",
    saved: "Saved",
    back: "Back",
  },
  bn: {
    title: "প্রোফাইল বদলান",
    photo: "ছবি বদলান",
    remove: "ছবি সরান",
    name: "আমরা আপনাকে কী নামে ডাকব?",
    placeholder: "আপনার নাম",
    save: "সেভ করুন",
    saved: "সেভ হয়েছে",
    back: "ফিরে যান",
  },
} as const;

export default function EditProfilePage() {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const profile = getProfile();

      setName(profile.displayName || `${profile.firstName} ${profile.lastName}`.trim());
      setAvatar(profile.avatar || "");
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const save = () => {
    const clean = name.trim();

    updateProfile({ firstName: clean, lastName: "", displayName: clean });
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-md space-y-4 pb-10">
      <div className="flex items-center gap-3">
        <Link
          href="/profile"
          aria-label={x.back}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)]"
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>

        <h1 className="text-xl font-bold">{x.title}</h1>
      </div>

      <section className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div className="flex flex-col items-center gap-3">
          <label className="relative block h-24 w-24 cursor-pointer" aria-label={x.photo}>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];

                event.target.value = "";

                if (!file) return;

                try {
                  const next = await fileToAvatar(file);

                  updateProfile({ avatar: next });
                  setAvatar(next);
                } catch {
                  /* not an image: ignore */
                }
              }}
            />

            <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--gold)]/60 bg-[var(--primary)] text-white">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <User size={40} aria-hidden="true" />
              )}
            </span>

            <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--gold)] text-[#2B1F00]">
              <Camera size={15} aria-hidden="true" />
            </span>
          </label>

          {avatar && (
            <button
              type="button"
              onClick={() => {
                updateProfile({ avatar: "" });
                setAvatar("");
              }}
              className="text-xs font-bold text-[var(--muted)] underline"
            >
              {x.remove}
            </button>
          )}
        </div>

        <label className="block">
          <span className="text-sm font-semibold">{x.name}</span>

          <input
            type="text"
            value={name}
            maxLength={40}
            onChange={(event) => {
              setName(event.target.value);
              setSaved(false);
            }}
            placeholder={x.placeholder}
            className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-base outline-none focus:border-[var(--primary)]"
          />
        </label>

        <button
          type="button"
          onClick={save}
          disabled={name.trim().length === 0}
          className="w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
        >
          {saved ? x.saved : x.save}
        </button>
      </section>
    </div>
  );
}

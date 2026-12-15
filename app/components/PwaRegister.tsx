"use client";

import { useEffect } from "react";

/* Registers the service worker so the app opens without internet.
   Only in the real build, so it never gets in the way while developing. */
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then((registration) => {
        /* Save every page for offline use (at most once a day) */
        registration.active?.postMessage({ type: "precache" });
      })
      .catch(() => {
        /* The app works fine without it. */
      });
  }, []);

  return null;
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // Time machine and Freedom Path now live inside My Vision.
    return [
      { source: "/time-machine", destination: "/vision", permanent: false },
      { source: "/freedom", destination: "/vision", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        // The service worker must always be fetched fresh so updates reach people.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;

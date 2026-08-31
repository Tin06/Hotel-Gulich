import type { NextConfig } from "next";

const config: NextConfig = {
  // the repo root also holds the previous static build under legacy/
  turbopack: { root: import.meta.dirname },
  images: {
    // the photographs are wide; these are the widths next/image may emit
    deviceSizes: [640, 768, 1024, 1280, 1440, 1920, 2048],
    imageSizes: [256, 384, 512],
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
};

export default config;

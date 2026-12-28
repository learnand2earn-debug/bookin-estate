import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp"],
    deviceSizes: [384, 640, 828, 1080, 1344],
    imageSizes: [96, 192, 256, 320],
  },
};

export default nextConfig;

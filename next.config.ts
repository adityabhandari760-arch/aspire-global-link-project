import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: [
    "*.asia-east1.run.app",
    "*.run.app",
    "*.aistudio.google.com",
    "aistudio.google.com",
    "*.google.com",
    "localhost",
    "127.0.0.1",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "aspiregloballink.com",
      },
    ],
  },
};

export default nextConfig;

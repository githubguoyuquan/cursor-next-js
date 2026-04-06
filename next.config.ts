import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: [
      "fastly.picsum.photos",
      "picsum.photos",
      "thirdwx.qlogo.cn",
      "wx.qlogo.cn",
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "thirdwx.qlogo.cn",
      },
      {
        protocol: "https",
        hostname: "wx.qlogo.cn",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "fastly.picsum.photos",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;

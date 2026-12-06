import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: "/contact", destination: "/faq", permanent: false },
      { source: "/pt/contacto", destination: "/pt/faq", permanent: false },
    ];
  },
};

export default nextConfig;

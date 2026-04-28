import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '*.googleusercontent.com', // O asterisco aceita qualquer subdomínio
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com', // Recomendado adicionar https também
      },
    ],
  },

};

export default nextConfig;

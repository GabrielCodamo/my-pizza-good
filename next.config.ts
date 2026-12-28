import type { NextConfig } from "next";
import { servidorDaEquipe } from "./lib/area";

const PAGINAS_DO_CLIENTE = ["/", "/menu", "/monte-sua-pizza", "/carrinho", "/checkout/:resto*", "/minha-conta/:resto*", "/login", "/cadastro"];

const nextConfig: NextConfig = {
  // Cada servidor precisa da sua pasta para os dois rodarem juntos
  distDir: servidorDaEquipe ? ".next-equipe" : ".next",
  // No servidor da equipe, a loja não aparece
  async redirects() {
    return servidorDaEquipe ? PAGINAS_DO_CLIENTE.map((source) => ({ source, destination: "/painel", permanent: false })) : [];
  },
  // Não informa a tecnologia usada
  poweredByHeader: false,
  // No "npm run dev", o Next mostraria no terminal os dados enviados nos formulários
  logging: { serverFunctions: false },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Impede que outro site abra este dentro de uma moldura para enganar a pessoa
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Só vale em HTTPS; o navegador ignora em localhost
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
    ];
  },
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

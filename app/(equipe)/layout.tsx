import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { servidorDaEquipe } from "@/lib/area"

export function generateMetadata(): Metadata {
  return servidorDaEquipe ? { title: "Equipe | MyPizzaGood", robots: { index: false } } : {}
}

// No site do cliente, a área da equipe não existe
export default function EquipeLayout({ children }: { children: React.ReactNode }) {
  if (!servidorDaEquipe) notFound()
  return children
}

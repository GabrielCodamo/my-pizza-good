import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { areaAtual } from "@/lib/area"

export function generateMetadata(): Metadata {
  return areaAtual === "equipe" ? { title: "Equipe | MyPizzaGood", robots: { index: false } } : {}
}

// No site do cliente, a área da equipe não existe
export default function EquipeLayout({ children }: { children: React.ReactNode }) {
  if (areaAtual !== "equipe") notFound()
  return children
}

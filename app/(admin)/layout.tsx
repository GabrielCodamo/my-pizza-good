import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { areaAtual } from "@/lib/area"

export function generateMetadata(): Metadata {
  return areaAtual === "admin" ? { title: "Admin | MyPizzaGood", robots: { index: false } } : {}
}

// Nos outros servidores, a administração não existe
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (areaAtual !== "admin") notFound()
  return children
}

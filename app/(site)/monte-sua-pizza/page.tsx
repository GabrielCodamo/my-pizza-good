import type { Metadata } from "next"
import { connection } from "next/server"
import Montador from "@/components/montagem/montador"
import { buscarCatalogo } from "@/lib/montagem"

export const metadata: Metadata = { title: "Monte sua pizza | MyPizzaGood" }

export default async function MonteSuaPizzaPage() {
  await connection()
  const catalogo = await buscarCatalogo()

  return (
    <main className="flex-1 w-full bg-back font-secondary">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-10 pt-8 sm:pt-12 pb-20">
        <Montador catalogo={catalogo} />
      </div>
    </main>
  )
}

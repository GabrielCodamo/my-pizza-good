import type { Metadata } from "next"
import { redirect } from "next/navigation"
import Carrinho from "@/components/carrinho/carrinho"
import { buscarCatalogo } from "@/lib/montagem"
import { buscarUsuarioLogado } from "@/lib/sessao"

export const metadata: Metadata = { title: "Carrinho | MyPizzaGood" }

export default async function CarrinhoPage() {
  if (!(await buscarUsuarioLogado())) redirect("/login?pedido=1")
  const catalogo = await buscarCatalogo()

  return (
    <main className="flex-1 w-full bg-back font-secondary">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-10 pt-8 sm:pt-12 pb-20">
        <h1 className="font-primary font-black text-4xl sm:text-5xl text-white">Seu pedido</h1>
        <p className="mt-2 text-sm sm:text-base text-texto-suave">Confira tudo antes de finalizar.</p>
        <Carrinho catalogo={catalogo} />
      </div>
    </main>
  )
}

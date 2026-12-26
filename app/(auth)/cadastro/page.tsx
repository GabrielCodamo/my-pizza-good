import type { Metadata } from "next"
import Image from "next/image"
import CadastroForm from "@/components/auth/cadastro-form"
import fundo from "@/public/image/imagebackPizza.png"

export const metadata: Metadata = { title: "Criar conta | MyPizzaGood" }

type Props = { searchParams: Promise<{ pedido?: string | string[] }> }

export default async function CadastroPage({ searchParams }: Props) {
  // Veio de uma pizza escolhida: depois de entrar, volta para o pedido
  const pedido = (await searchParams).pedido === "1"

  return (
    <main className="relative flex flex-1 items-center justify-center min-h-dvh overflow-hidden bg-back px-4 sm:px-5 py-10 sm:py-16">
      <Image src={fundo} alt="" preload fill sizes="100vw" className="object-cover opacity-5 select-none" />
      <CadastroForm pedido={pedido} />
    </main>
  )
}

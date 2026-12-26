import type { Metadata } from "next"
import Image from "next/image"
import LoginForm from "@/components/auth/login-form"
import foto from "@/public/pizzas/login.jpg"

export const metadata: Metadata = { title: "Entrar | MyPizzaGood" }

type Props = { searchParams: Promise<{ pedido?: string | string[] }> }

export default async function LoginPage({ searchParams }: Props) {
  // Veio de uma pizza escolhida: depois de entrar, volta para o pedido
  const pedido = (await searchParams).pedido === "1"

  return (
    <main className="relative flex flex-1 items-center justify-center min-h-dvh overflow-hidden bg-[#161616] px-5 py-10 lg:pr-[20%]">
      <div className="absolute inset-y-0 right-0 w-full lg:w-1/2 opacity-20 lg:opacity-100">
        <Image src={foto} alt="" preload fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover select-none" />
        <div className="absolute inset-0 hidden lg:block bg-linear-to-r from-[#161616] to-transparent to-45%" />
      </div>
      <LoginForm pedido={pedido} />
    </main>
  )
}

import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Página não encontrada | MyPizzaGood" }

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center bg-back px-5 py-16 text-center font-secondary">
      <Link href="/" className="font-primary text-xl font-bold text-brand">MyPizzaGood</Link>
      <p className="mt-10 font-primary text-7xl font-black text-[#FABD00] sm:text-8xl">404</p>
      <h1 className="mt-4 font-primary text-3xl font-black text-white sm:text-4xl">Essa fatia não existe</h1>
      <p className="mt-3 max-w-sm text-[#E5CFCD]">A página que você procura não foi encontrada. Que tal escolher uma pizza?</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/menu" className="flex h-12 items-center rounded-md bg-brand px-6 font-primary font-bold text-DarkNeutral transition-colors hover:bg-brand/85">Ver cardápio</Link>
        <Link href="/" className="flex h-12 items-center rounded-md bg-[#353534] px-6 font-primary font-bold text-white transition-colors hover:bg-[#353534]/80">Voltar ao início</Link>
      </div>
    </main>
  )
}

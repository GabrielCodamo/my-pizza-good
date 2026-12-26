import Link from "next/link"
import { ShoppingBag } from "lucide-react"

export default function SemPedidos() {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-10 text-center">
      <ShoppingBag aria-hidden className="size-10 text-texto-inativo" />
      <p className="text-sm text-texto-suave">Você ainda não fez nenhum pedido.</p>
      <Link href="/menu" className="rounded-lg bg-brand px-6 py-3 font-bold text-DarkNeutral transition-colors hover:bg-brand/85">Ver cardápio</Link>
    </div>
  )
}

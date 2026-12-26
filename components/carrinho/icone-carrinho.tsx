"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { useCarrinho } from "@/components/carrinho/usar-carrinho"

export default function IconeCarrinho() {
  const total = (useCarrinho() ?? []).reduce((soma, item) => soma + item.quantidade, 0)

  return (
    <Link href="/carrinho" aria-label={total > 0 ? `Carrinho, ${total} ${total === 1 ? "item" : "itens"}` : "Carrinho"}
      className="relative flex size-10 shrink-0 items-center justify-center rounded-xl text-red-500 hover:text-brand">
      <ShoppingCart aria-hidden className="size-5" />
      {total > 0 && (
        <span aria-hidden className="absolute top-0 right-0 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
          {total > 99 ? "99+" : total}
        </span>
      )}
    </Link>
  )
}

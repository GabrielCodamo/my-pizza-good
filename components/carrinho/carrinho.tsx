"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { ArrowRight, ShoppingCart } from "lucide-react"
import ItensDoCarrinho, { useResumoCarrinho } from "@/components/carrinho/itens-do-carrinho"
import type { Catalogo } from "@/lib/carrinho"
import { formatarPreco } from "@/lib/pizza"

export default function Carrinho({ catalogo }: { catalogo: Catalogo }) {
  const resumo = useResumoCarrinho(catalogo)
  const [avisoCupom, setAvisoCupom] = useState("")
  const [avisoPedido, setAvisoPedido] = useState("")

  if (!resumo) return <p className="mt-10 text-texto-fraco">Carregando seu carrinho...</p>

  if (resumo.linhas.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center gap-5 rounded-xl bg-cartao px-6 py-16 text-center">
        <ShoppingCart aria-hidden className="size-12 text-texto-inativo" />
        <p className="text-texto-suave">Seu carrinho está vazio.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/menu" className="rounded-lg bg-brand hover:bg-brand/85 px-6 py-3 font-bold text-DarkNeutral transition-colors">Ver cardápio</Link>
          <Link href="/monte-sua-pizza" className="rounded-lg bg-botao hover:bg-[#404040] px-6 py-3 font-bold text-white transition-colors">Montar minha pizza</Link>
        </div>
      </div>
    )
  }

  const { linhas, subtotal, entrega, total } = resumo

  function aplicarCupom(evento: FormEvent) {
    evento.preventDefault()
    setAvisoCupom("Nenhum cupom disponível no momento.")
  }

  return (
    <div className="mt-10 grid items-start gap-6 lg:gap-10 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <ItensDoCarrinho linhas={linhas} />

      <section aria-labelledby="resumo" className="rounded-xl bg-cartao p-6 sm:p-7 lg:sticky lg:top-6">
        <h2 id="resumo" className="border-b border-white/10 pb-4 font-primary font-bold text-2xl text-white">Resumo</h2>
        <dl className="mt-5 flex flex-col gap-4 text-sm text-texto-suave">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatarPreco(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Taxa de entrega</dt><dd>{formatarPreco(entrega)}</dd></div>
        </dl>
        <form onSubmit={aplicarCupom} className="mt-6 flex h-12 items-center rounded-md bg-back pr-4 ring-1 ring-transparent focus-within:ring-brand">
          <input name="cupom" aria-label="Cupom de desconto" placeholder="Adicionar cupom" required maxLength={30} autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-texto-apagado outline-none" />
          <button type="submit" className="text-sm font-bold text-brand hover:underline cursor-pointer">Aplicar</button>
        </form>
        {avisoCupom && <p role="status" className="mt-2 text-xs text-texto-suave">{avisoCupom}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5">
          <span className="text-white">Total</span>
          <span className="text-3xl font-extrabold text-amarelo">{formatarPreco(total)}</span>
        </div>
        <button type="button" disabled={subtotal === 0} onClick={() => setAvisoPedido("A finalização do pedido ainda não está disponível.")}
          className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-md bg-brand hover:bg-brand/85 font-primary font-bold text-DarkNeutral cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 transition-colors">
          Finalizar pedido <ArrowRight aria-hidden className="size-4" />
        </button>
        {avisoPedido && <p role="status" className="mt-3 text-center text-xs text-texto-suave">{avisoPedido}</p>}
      </section>
    </div>
  )
}

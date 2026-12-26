"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { ArrowRight, ShoppingCart, Trash2 } from "lucide-react"
import ItemCard from "@/components/carrinho/item-card"
import { mudarQuantidade, remover, useCarrinho } from "@/components/carrinho/usar-carrinho"
import { chaveDoItem, detalharItem, TAXA_ENTREGA_CENTAVOS, type Catalogo } from "@/lib/carrinho"
import { formatarPreco } from "@/lib/pizza"

export default function Carrinho({ catalogo }: { catalogo: Catalogo }) {
  const itens = useCarrinho()
  const [avisoCupom, setAvisoCupom] = useState("")
  const [avisoPedido, setAvisoPedido] = useState("")

  if (!itens) return <p className="mt-10 text-[#A3A3A3]">Carregando seu carrinho...</p>

  if (itens.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center gap-5 rounded-xl bg-[#1F1F1F] px-6 py-16 text-center">
        <ShoppingCart aria-hidden className="size-12 text-[#6B6B6B]" />
        <p className="text-[#E5CFCD]">Seu carrinho está vazio.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/menu" className="rounded-lg bg-brand hover:bg-brand/85 px-6 py-3 font-bold text-DarkNeutral transition-colors">Ver cardápio</Link>
          <Link href="/monte-sua-pizza" className="rounded-lg bg-[#353534] hover:bg-[#404040] px-6 py-3 font-bold text-white transition-colors">Montar minha pizza</Link>
        </div>
      </div>
    )
  }

  const linhas = itens.map((item) => ({ item, chave: chaveDoItem(item), detalhe: detalharItem(item, catalogo) }))
  const subtotal = linhas.reduce((soma, { item, detalhe }) => soma + (detalhe ? detalhe.preco.atual * item.quantidade : 0), 0)
  const entrega = subtotal > 0 ? TAXA_ENTREGA_CENTAVOS : 0

  function aplicarCupom(evento: FormEvent) {
    evento.preventDefault()
    setAvisoCupom("Nenhum cupom disponível no momento.")
  }

  return (
    <div className="mt-10 grid items-start gap-6 lg:gap-10 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <ul className="flex flex-col gap-5">
        {linhas.map(({ item, chave, detalhe }) => (
          <li key={chave}>
            {detalhe ? (
              <ItemCard item={item} detalhe={detalhe} aoMudar={(quantidade) => mudarQuantidade(chave, quantidade)} aoRemover={() => remover(chave)} />
            ) : (
              <div className="flex items-center justify-between gap-4 rounded-xl bg-[#1F1F1F] p-5 text-sm text-[#A3A3A3]">
                Este item não está mais disponível e não entra no total.
                <button type="button" aria-label="Remover item indisponível" onClick={() => remover(chave)} className="text-brand cursor-pointer p-2">
                  <Trash2 aria-hidden className="size-5" />
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <section aria-labelledby="resumo" className="rounded-xl bg-[#1F1F1F] p-6 sm:p-7 lg:sticky lg:top-6">
        <h2 id="resumo" className="border-b border-white/10 pb-4 font-primary font-bold text-2xl text-white">Resumo</h2>
        <dl className="mt-5 flex flex-col gap-4 text-sm text-[#E5CFCD]">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatarPreco(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Taxa de entrega</dt><dd>{formatarPreco(entrega)}</dd></div>
        </dl>
        <form onSubmit={aplicarCupom} className="mt-6 flex h-12 items-center rounded-md bg-[#131313] pr-4 ring-1 ring-transparent focus-within:ring-brand">
          <input name="cupom" aria-label="Cupom de desconto" placeholder="Adicionar cupom" required maxLength={30} autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-[#8A8A8A] outline-none" />
          <button type="submit" className="text-sm font-bold text-brand hover:underline cursor-pointer">Aplicar</button>
        </form>
        {avisoCupom && <p role="status" className="mt-2 text-xs text-[#E5CFCD]">{avisoCupom}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5">
          <span className="text-white">Total</span>
          <span className="text-3xl font-extrabold text-[#FABD00]">{formatarPreco(subtotal + entrega)}</span>
        </div>
        <button type="button" disabled={subtotal === 0} onClick={() => setAvisoPedido("A finalização do pedido ainda não está disponível.")}
          className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-md bg-brand hover:bg-brand/85 font-primary font-bold text-DarkNeutral cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 transition-colors">
          Finalizar pedido <ArrowRight aria-hidden className="size-4" />
        </button>
        {avisoPedido && <p role="status" className="mt-3 text-center text-xs text-[#E5CFCD]">{avisoPedido}</p>}
      </section>
    </div>
  )
}

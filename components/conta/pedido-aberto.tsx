"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import ItensDoCarrinho, { useResumoCarrinho } from "@/components/carrinho/itens-do-carrinho"
import LinhaPedido from "@/components/conta/linha-pedido"
import SemPedidos from "@/components/conta/sem-pedidos"
import StatusDoPedido from "@/components/conta/status-do-pedido"
import type { Catalogo } from "@/lib/carrinho"
import { formatarPreco } from "@/lib/pizza"

// O pedido em aberto é o próprio carrinho: mudou em um lugar, muda no outro, mesmo em outra aba

type Props = {
  catalogo: Catalogo
  /** false = sem carrinho não há nada para mostrar, e aparece o aviso de lista vazia */
  temPedidos: boolean
}

export function PedidoAbertoResumido({ catalogo, temPedidos }: Props) {
  const resumo = useResumoCarrinho(catalogo)
  if (!resumo) return null
  if (resumo.linhas.length === 0) return temPedidos ? null : <li><SemPedidos /></li>

  const total = resumo.linhas.reduce((soma, { item }) => soma + item.quantidade, 0)
  return (
    <LinhaPedido href="/minha-conta/pedidos" titulo="Pedido em aberto" detalhe={`No carrinho • ${total} ${total === 1 ? "item" : "itens"}`}
      fotos={resumo.linhas.find(({ detalhe }) => detalhe)?.detalhe?.fotos ?? []} totalCentavos={resumo.total} status={<StatusDoPedido status="ABERTO" />} />
  )
}

export default function PedidoAberto({ catalogo, temPedidos }: Props) {
  const resumo = useResumoCarrinho(catalogo)
  if (!resumo) return null
  if (resumo.linhas.length === 0) return temPedidos ? null : <div className="rounded-2xl bg-cartao p-5"><SemPedidos /></div>

  return (
    <section aria-labelledby="pedido-aberto" className="rounded-2xl border border-amarelo/30 bg-cartao p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id="pedido-aberto" className="font-primary text-lg font-bold text-white">Pedido em aberto</h2>
          <p className="text-xs text-texto-fraco">O que está no seu carrinho agora</p>
        </div>
        <StatusDoPedido status="ABERTO" />
      </div>
      <div className="mt-5"><ItensDoCarrinho linhas={resumo.linhas} /></div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
        <p className="text-sm text-texto-suave">
          Total com entrega <span className="block text-2xl font-extrabold text-amarelo">{formatarPreco(resumo.total)}</span>
        </p>
        <Link href="/carrinho" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 font-primary font-bold text-DarkNeutral transition-colors hover:bg-brand/85 sm:w-auto">
          Ir para o carrinho <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  )
}

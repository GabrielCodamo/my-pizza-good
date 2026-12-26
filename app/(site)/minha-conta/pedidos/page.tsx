import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ChevronDown } from "lucide-react"
import ItemCard from "@/components/carrinho/item-card"
import AtualizarSozinho from "@/components/comum/atualizar-sozinho"
import PedidoAberto from "@/components/conta/pedido-aberto"
import StatusDoPedido from "@/components/conta/status-do-pedido"
import { buscarPedidos } from "@/lib/conta"
import { buscarCatalogo } from "@/lib/montagem"
import { sincronizarPendentes } from "@/lib/pagamento"
import { formatarPreco } from "@/lib/pizza"
import { buscarUsuarioLogado } from "@/lib/sessao"

export const metadata: Metadata = { title: "Meus Pedidos | MyPizzaGood" }

export default async function MeusPedidosPage() {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/login")
  await sincronizarPendentes(usuario.id)
  const [pedidos, catalogo] = await Promise.all([buscarPedidos(usuario.id), buscarCatalogo()])

  const emAndamento = pedidos.some(({ status }) => status !== "ENTREGUE" && status !== "CANCELADO")

  return (
    <>
      {emAndamento && <AtualizarSozinho segundos={30} />}
      <h1 className="font-primary text-3xl font-black text-white sm:text-4xl">Meus pedidos</h1>
      <PedidoAberto catalogo={catalogo} temPedidos={pedidos.length > 0} />
      {pedidos.map((pedido) => (
        <section key={pedido.id} id={`pedido-${pedido.id}`} aria-labelledby={`titulo-${pedido.id}`} className="scroll-mt-6 rounded-2xl bg-cartao p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div>
              <h2 id={`titulo-${pedido.id}`} className="font-primary text-lg font-bold text-white">Pedido #{pedido.id}</h2>
              <p className="text-xs text-texto-fraco">{pedido.data} • {pedido.totalItens} {pedido.totalItens === 1 ? "item" : "itens"}</p>
            </div>
            <StatusDoPedido status={pedido.status} />
          </div>
          {/* Recolhido: um pedido já feito não pode parecer um carrinho em aberto */}
          <details className="group mt-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-xl bg-campo px-4 py-2.5 text-sm text-texto-suave transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1 truncate">{pedido.itens.map(({ item, detalhe }) => `${item.quantidade}x ${detalhe.nome}`).join(", ")}</span>
              <span className="shrink-0 text-xs font-bold text-white group-open:hidden">Ver pizzas</span>
              <span className="hidden shrink-0 text-xs font-bold text-white group-open:inline">Esconder</span>
              <ChevronDown aria-hidden className="size-4 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="mt-4 flex flex-col gap-4">
              {pedido.itens.map(({ id, item, detalhe }) => <li key={id}><ItemCard item={item} detalhe={detalhe} /></li>)}
            </ul>
          </details>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <p className="text-sm text-texto-suave">
              Total com entrega <span className="block text-2xl font-extrabold text-amarelo">{formatarPreco(pedido.totalCentavos)}</span>
            </p>
            <Link href={`/checkout/${pedido.id}`} className="flex h-11 items-center rounded-xl bg-botao px-5 text-sm font-bold text-white transition-colors hover:bg-[#404040]">
              {pedido.status === "AGUARDANDO_PAGAMENTO" ? "Pagar agora" : "Ver detalhes"}
            </Link>
          </div>
        </section>
      ))}
    </>
  )
}

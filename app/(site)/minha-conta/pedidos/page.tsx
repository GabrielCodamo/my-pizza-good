import type { Metadata } from "next"
import { redirect } from "next/navigation"
import ItemCard from "@/components/carrinho/item-card"
import PedidoAberto from "@/components/conta/pedido-aberto"
import StatusDoPedido from "@/components/conta/status-do-pedido"
import { buscarPedidos } from "@/lib/conta"
import { buscarCatalogo } from "@/lib/montagem"
import { formatarPreco } from "@/lib/pizza"
import { buscarUsuarioLogado } from "@/lib/sessao"

export const metadata: Metadata = { title: "Meus Pedidos | MyPizzaGood" }

export default async function MeusPedidosPage() {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/login")
  const [pedidos, catalogo] = await Promise.all([buscarPedidos(usuario.id), buscarCatalogo()])

  return (
    <>
      <h1 className="font-primary text-3xl font-black text-white sm:text-4xl">Meus pedidos</h1>
      <PedidoAberto catalogo={catalogo} temPedidos={pedidos.length > 0} />
      {pedidos.map((pedido) => (
        <section key={pedido.id} id={`pedido-${pedido.id}`} aria-labelledby={`titulo-${pedido.id}`} className="scroll-mt-6 rounded-2xl bg-cartao p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div>
              <h2 id={`titulo-${pedido.id}`} className="font-primary text-lg font-bold text-white">Pedido #{pedido.id}</h2>
              <p className="text-xs text-texto-fraco">{pedido.data}</p>
            </div>
            <StatusDoPedido status={pedido.status} />
          </div>
          <ul className="mt-5 flex flex-col gap-4">
            {pedido.itens.map(({ id, item, detalhe }) => <li key={id}><ItemCard item={item} detalhe={detalhe} /></li>)}
          </ul>
          <p className="mt-5 flex flex-wrap items-baseline justify-between gap-2 border-t border-white/10 pt-4 text-sm text-texto-suave">
            Total com entrega <span className="text-2xl font-extrabold text-amarelo">{formatarPreco(pedido.totalCentavos)}</span>
          </p>
        </section>
      ))}
    </>
  )
}

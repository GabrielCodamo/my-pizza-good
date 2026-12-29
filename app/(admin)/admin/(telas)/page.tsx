import Link from "next/link"
import { Plus } from "lucide-react"
import { botaoVermelho, Numeros, Titulo, Vazio } from "@/components/admin/partes"
import TabelaPizzas from "@/components/admin/tabela-pizzas"
import AtualizarSozinho from "@/components/comum/atualizar-sozinho"
import StatusDoPedido from "@/components/conta/status-do-pedido"
import { buscarIndicadores, buscarPedidosAoVivo, buscarPizzasDoAdmin } from "@/lib/admin"
import { sincronizarRecentes } from "@/lib/pagamento"
import type { PedidoDoPainel } from "@/lib/painel"
import { formatarPreco } from "@/lib/pizza"
import { registrarFalha } from "@/lib/registrar-falha"
import { exigirAcesso } from "@/lib/sessao"

const PIZZAS_NO_RESUMO = 6

const borda: Partial<Record<PedidoDoPainel["status"], string>> = { RECEBIDO: "border-amarelo", EM_PREPARO: "border-brand", SAIU_PARA_ENTREGA: "border-sky-300" }

export default async function VisaoGeralPage() {
  await exigirAcesso("admin")
  await sincronizarRecentes().catch((erro) => registrarFalha("pagamentos no admin", erro))
  const [{ hoje, mes, emAndamento, ticketMedio }, pedidos, pizzas] = await Promise.all([buscarIndicadores(), buscarPedidosAoVivo(), buscarPizzasDoAdmin()])
  const quantos = (total: number) => `${total} ${total === 1 ? "pedido" : "pedidos"}`

  return (
    <>
      <AtualizarSozinho segundos={10} />
      <Titulo titulo="Visão geral" texto="Como está a pizzaria agora." />
      <Numeros itens={[
        { nome: "Vendas hoje", valor: formatarPreco(hoje.total), detalhe: quantos(hoje.pedidos) },
        { nome: "Vendas no mês", valor: formatarPreco(mes.total), detalhe: quantos(mes.pedidos) },
        { nome: "Valor médio por pedido", valor: formatarPreco(ticketMedio), detalhe: "Neste mês" },
        { nome: "Em andamento", valor: String(emAndamento), detalhe: "Do recebido até a entrega" },
      ]} />

      <div className="mt-8 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="cardapio" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="cardapio" className="font-primary text-xl font-bold text-white">Cardápio</h2>
            <Link href="/admin/cardapio?nova=1" className={botaoVermelho}><Plus aria-hidden className="size-4" /> Nova pizza</Link>
          </div>
          <TabelaPizzas pizzas={pizzas.slice(0, PIZZAS_NO_RESUMO)} />
          <Link href="/admin/cardapio" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-brand hover:underline">Ver as {pizzas.length} pizzas</Link>
        </section>

        <section aria-labelledby="ao-vivo" className="min-w-0">
          <div className="mb-4 flex min-h-11 items-center justify-between gap-3">
            <h2 id="ao-vivo" className="font-primary text-xl font-bold text-white">Pedidos ao vivo</h2>
            <span className="flex items-center gap-1.5 text-xs text-emerald-300"><span aria-hidden className="size-2 rounded-full bg-current" /> a cada 10s</span>
          </div>
          {pedidos.length === 0 ? <Vazio>Nenhum pedido em andamento.</Vazio> : (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-1">
              {pedidos.map((pedido) => (
                <li key={pedido.id}>
                  <Link href={`/admin/pedidos?busca=${pedido.id}`} className={`block rounded-xl border-l-4 bg-cartao p-4 transition-colors hover:bg-cartao-claro ${borda[pedido.status]}`}>
                    <span className="flex flex-wrap items-center justify-between gap-x-3">
                      <strong className="font-primary text-white">Pedido #{pedido.id}</strong>
                      <StatusDoPedido status={pedido.status} />
                    </span>
                    <span className="mt-2 block text-sm font-bold text-white wrap-anywhere">{pedido.cliente}</span>
                    <span className="mt-0.5 line-clamp-2 text-xs text-texto-suave">{pedido.itens.map(({ quantidade, nome }) => `${quantidade}x ${nome}`).join(", ")}</span>
                    <span className="mt-3 flex items-center justify-between gap-3 text-xs text-texto-suave">{pedido.quando}<strong className="text-sm text-amarelo">{formatarPreco(pedido.totalCentavos)}</strong></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/pedidos" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-brand hover:underline">Ver todos os pedidos</Link>
        </section>
      </div>
    </>
  )
}

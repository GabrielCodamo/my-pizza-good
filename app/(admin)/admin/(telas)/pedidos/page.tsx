import type { Metadata } from "next"
import Link from "next/link"
import ListaPedidos from "@/components/admin/lista-pedidos"
import { Busca, Paginas, Titulo, Vazio } from "@/components/admin/partes"
import AtualizarSozinho from "@/components/comum/atualizar-sozinho"
import { buscarHistorico, filtrosDePedido, lerBusca, lerPagina, POR_PAGINA, type FiltroDePedido } from "@/lib/admin"
import { exigirAcesso } from "@/lib/sessao"

export const metadata: Metadata = { title: "Pedidos | Admin MyPizzaGood" }

export default async function PedidosPage({ searchParams }: { searchParams: Promise<{ ver?: string; busca?: string; pagina?: string }> }) {
  await exigirAcesso("admin")
  const parametros = await searchParams
  const filtro: FiltroDePedido = Object.hasOwn(filtrosDePedido, parametros.ver ?? "") ? (parametros.ver as FiltroDePedido) : "todos"
  const busca = lerBusca(parametros.busca)
  const pagina = lerPagina(parametros.pagina)
  const { total, pedidos } = await buscarHistorico(filtro, busca, pagina)

  const link = (ver: string, paginaNova = 1) => {
    const query = new URLSearchParams({ ...(ver !== "todos" && { ver }), ...(busca && { busca }), ...(paginaNova > 1 && { pagina: String(paginaNova) }) })
    return query.size ? `/admin/pedidos?${query}` : "/admin/pedidos"
  }

  return (
    <>
      <AtualizarSozinho segundos={15} />
      <Titulo titulo="Pedidos" texto="Acompanhe tudo. As etapas são marcadas pela equipe, no painel dela." />
      <div className="mt-7 mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Situação" className="flex flex-wrap gap-2">
          {Object.entries(filtrosDePedido).map(([ver, { nome }]) => (
            <Link key={ver} href={link(ver)} aria-current={ver === filtro ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-full px-4 text-sm font-bold transition-colors ${ver === filtro ? "bg-brand text-DarkNeutral" : "bg-botao text-white hover:bg-[#404040]"}`}>{nome}</Link>
          ))}
        </nav>
        <Busca key={busca} valor={busca} dica="Número do pedido ou cliente" manter={filtro === "todos" ? {} : { ver: filtro }} />
      </div>
      {pedidos.length === 0
        ? <Vazio>Nenhum pedido encontrado.</Vazio>
        // Sem a chave, a lista manteria aberto o pedido da busca anterior
        : <ListaPedidos key={`${filtro}-${busca}`} pedidos={pedidos} aberto={busca !== "" && total === 1} />}
      {pedidos.length > 0 && <Paginas atual={pagina} total={total} porPagina={POR_PAGINA} nome={total === 1 ? "pedido" : "pedidos"} link={(nova) => link(filtro, nova)} />}
    </>
  )
}

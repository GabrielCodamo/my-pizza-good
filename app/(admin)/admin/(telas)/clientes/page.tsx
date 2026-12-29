import type { Metadata } from "next"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { Busca, Paginas, Titulo, Vazio } from "@/components/admin/partes"
import { buscarClientes, lerBusca, lerPagina, POR_PAGINA } from "@/lib/admin"
import { formatarPreco } from "@/lib/pizza"
import { exigirAcesso } from "@/lib/sessao"

export const metadata: Metadata = { title: "Clientes | Admin MyPizzaGood" }

export default async function ClientesPage({ searchParams }: { searchParams: Promise<{ busca?: string; pagina?: string }> }) {
  await exigirAcesso("admin")
  const parametros = await searchParams
  const busca = lerBusca(parametros.busca)
  const pagina = lerPagina(parametros.pagina)
  const { total, clientes } = await buscarClientes(busca, pagina)

  return (
    <>
      <Titulo titulo="Clientes" texto="Quem tem conta no site. Cada R$ 1 em pedidos entregues vale 1 ponto.">
        <Busca key={busca} valor={busca} dica="Nome, e-mail ou telefone" />
      </Titulo>
      <div className="mt-7">
        {clientes.length === 0 ? <Vazio>Nenhum cliente encontrado.</Vazio> : (
          <ul className="flex flex-col gap-2">
            {clientes.map((cliente) => (
              <li key={cliente.id}>
                <Link href={`/admin/clientes/${cliente.id}`} className="flex items-center gap-4 rounded-xl bg-cartao px-4 py-4 transition-colors hover:bg-cartao-claro sm:px-5">
                  <span className="grid min-w-0 flex-1 grid-cols-1 gap-x-5 gap-y-3 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center">
                    <span className="min-w-0">
                      <strong className="block text-sm text-white wrap-anywhere">{cliente.nome}</strong>
                      <span className="block text-xs text-texto-suave wrap-anywhere">{cliente.email} • {cliente.telefone}</span>
                    </span>
                    <span className="grid grid-cols-3 gap-3 text-sm font-bold text-white">
                      <span>{cliente.totalPedidos}<small className="block text-xs font-normal text-texto-fraco">{cliente.totalPedidos === 1 ? "pedido" : "pedidos"}</small></span>
                      <span className="text-amarelo wrap-anywhere">{formatarPreco(cliente.gastoCentavos)}<small className="block text-xs font-normal text-texto-fraco">em compras</small></span>
                      <span>{cliente.pontos.toLocaleString("pt-BR")}<small className="block text-xs font-normal text-texto-fraco">pontos</small></span>
                    </span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-texto-suave" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {clientes.length > 0 && <Paginas atual={pagina} total={total} porPagina={POR_PAGINA} nome={total === 1 ? "cliente" : "clientes"}
          link={(nova) => `/admin/clientes?${new URLSearchParams({ ...(busca && { busca }), pagina: String(nova) })}`} />}
      </div>
    </>
  )
}

import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import AtualizarSozinho from "@/components/comum/atualizar-sozinho"
import PedidoCard from "@/components/painel/pedido-card"
import type { StatusPedido } from "@/lib/generated/prisma/enums"
import { sincronizarRecentes } from "@/lib/pagamento"
import { buscarPedidosDoPainel } from "@/lib/painel"
import { registrarFalha } from "@/lib/registrar-falha"
import { buscarUsuarioLogado } from "@/lib/sessao"

export async function generateMetadata(): Promise<Metadata> {
  const usuario = await buscarUsuarioLogado()
  return usuario?.admin ? { title: "Painel da pizzaria | MyPizzaGood", robots: { index: false } } : {}
}

const colunas: { status: StatusPedido; titulo: string; vazio: string }[] = [
  { status: "RECEBIDO", titulo: "Recebidos", vazio: "Nenhum pedido novo." },
  { status: "EM_PREPARO", titulo: "Em preparo", vazio: "Nada no forno agora." },
  { status: "SAIU_PARA_ENTREGA", titulo: "Saiu para entrega", vazio: "Nenhuma entrega na rua." },
]

export default async function PainelPage({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/login")
  // Para quem não é da pizzaria, o painel nem existe
  if (!usuario.admin) notFound()

  const encerrados = (await searchParams).ver === "encerrados"
  // Pega pagamentos aprovados mesmo que o cliente tenha fechado a página
  if (!encerrados) await sincronizarRecentes().catch((erro) => registrarFalha("pagamentos no painel", erro))
  const pedidos = await buscarPedidosDoPainel(encerrados)

  const abas = [
    { nome: "Em andamento", link: "/painel", ativa: !encerrados },
    { nome: "Encerrados", link: "/painel?ver=encerrados", ativa: encerrados },
  ]

  return (
    <main className="flex-1 w-full bg-back font-secondary">
      {!encerrados && <AtualizarSozinho segundos={15} />}
      <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-20 sm:px-10 sm:pt-12">
        <h1 className="font-primary text-4xl font-black text-white sm:text-5xl">Painel da pizzaria</h1>
        <p className="mt-2 text-sm text-texto-suave sm:text-base">
          {encerrados ? "Os últimos 30 pedidos entregues ou cancelados." : "Pedidos novos aparecem aqui sozinhos."}
        </p>
        <nav aria-label="Pedidos" className="mt-6 flex flex-wrap gap-2">
          {abas.map(({ nome, link, ativa }) => (
            <Link key={link} href={link} aria-current={ativa ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-full px-5 text-sm font-bold transition-colors ${ativa ? "bg-brand text-DarkNeutral" : "bg-botao text-white hover:bg-[#404040]"}`}>{nome}</Link>
          ))}
        </nav>

        {encerrados ? (
          pedidos.length === 0
            ? <p className="mt-8 rounded-xl bg-painel p-8 text-center text-sm text-texto-suave">Nenhum pedido encerrado ainda.</p>
            : <div className="mt-8 grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">{pedidos.map((pedido) => <PedidoCard key={pedido.id} pedido={pedido} mostrarStatus />)}</div>
        ) : (
          <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-5">
            {colunas.map(({ status, titulo, vazio }) => {
              const daColuna = pedidos.filter((pedido) => pedido.status === status)
              return (
                <section key={status} aria-labelledby={status} className="min-w-0 rounded-2xl bg-painel p-3 sm:p-4">
                  <h2 id={status} className="flex items-center justify-between gap-3 px-1 pb-3 font-primary text-lg font-bold text-white">
                    {titulo} <span className="rounded-full bg-back px-3 py-0.5 text-sm text-amarelo">{daColuna.length}</span>
                  </h2>
                  <div className="flex flex-col gap-3">
                    {daColuna.length === 0
                      ? <p className="px-1 py-4 text-sm text-texto-suave">{vazio}</p>
                      : daColuna.map((pedido) => <PedidoCard key={pedido.id} pedido={pedido} />)}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}

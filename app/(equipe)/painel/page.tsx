import Link from "next/link"
import { redirect } from "next/navigation"
import AtualizarSozinho from "@/components/comum/atualizar-sozinho"
import AvisoPedidos from "@/components/painel/aviso-pedidos"
import BarraEquipe from "@/components/painel/barra-equipe"
import EntregueCard from "@/components/painel/entregue-card"
import PedidoCard from "@/components/painel/pedido-card"
import { sincronizarRecentes } from "@/lib/pagamento"
import { buscarEntreguesRecentes, buscarPedidosDoPainel } from "@/lib/painel"
import { registrarFalha } from "@/lib/registrar-falha"
import { buscarUsuarioLogado } from "@/lib/sessao"
import { nomeDaEtapa } from "@/lib/situacao"

// A mesma ordem que o cliente vê. A última coluna, Entregue, é só para conferir
const colunas = [
  { status: "RECEBIDO", tarefa: "Confira o pedido e comece o preparo.", vazio: "Nenhum pedido novo." },
  { status: "EM_PREPARO", tarefa: "Avise quando a pizza sair para entrega.", vazio: "Nada no forno agora." },
  { status: "SAIU_PARA_ENTREGA", tarefa: "Digite o código que o cliente disser.", vazio: "Nenhuma entrega na rua." },
] as const

export default async function PainelPage({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/painel/entrar")

  const encerrados = (await searchParams).ver === "encerrados"
  // Pega pagamentos aprovados mesmo que o cliente tenha fechado a página
  if (!encerrados) await sincronizarRecentes().catch((erro) => registrarFalha("pagamentos no painel", erro))
  const [pedidos, entregues] = await Promise.all([buscarPedidosDoPainel(encerrados), encerrados ? [] : buscarEntreguesRecentes()])

  const abas = [
    { nome: "Em andamento", link: "/painel", ativa: !encerrados },
    { nome: "Encerrados", link: "/painel?ver=encerrados", ativa: encerrados },
  ]

  return (
    <>
      <BarraEquipe nome={usuario.nome} />
      <main className="flex-1 w-full bg-back font-secondary">
        {!encerrados && <AtualizarSozinho segundos={10} emSegundoPlano />}
        <div className="mx-auto w-full max-w-[1500px] px-5 pt-8 pb-20 sm:px-10 sm:pt-10">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div>
              <h1 className="font-primary text-3xl font-black text-white sm:text-4xl">Painel da equipe</h1>
              <p className="mt-2 text-sm text-texto-suave">
                {encerrados ? "Os últimos 30 pedidos entregues ou cancelados." : "O cliente vê cada etapa que você marcar aqui."}
              </p>
            </div>
            <nav aria-label="Pedidos" className="flex flex-wrap gap-2">
              {abas.map(({ nome, link, ativa }) => (
                <Link key={link} href={link} aria-current={ativa ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-full px-5 text-sm font-bold transition-colors ${ativa ? "bg-brand text-DarkNeutral" : "bg-botao text-white hover:bg-[#404040]"}`}>{nome}</Link>
              ))}
            </nav>
          </div>
          {!encerrados && <AvisoPedidos recebidos={pedidos.filter(({ status }) => status === "RECEBIDO").map(({ id }) => id)} emAndamento={pedidos.map(({ id }) => id)} />}

          {encerrados ? (
            pedidos.length === 0
              ? <p className="mt-8 rounded-xl bg-painel p-8 text-center text-sm text-texto-suave">Nenhum pedido encerrado ainda.</p>
              : <div className="mt-8 grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">{pedidos.map((pedido) => <PedidoCard key={pedido.id} pedido={pedido} mostrarStatus />)}</div>
          ) : (
            <div className="mt-6 grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-4">
              {colunas.map(({ status, tarefa, vazio }, indice) => {
                const daColuna = pedidos.filter((pedido) => pedido.status === status)
                return (
                  <Coluna key={status} numero={indice + 1} titulo={nomeDaEtapa[status]} tarefa={tarefa} total={daColuna.length} vazio={vazio}>
                    {daColuna.map((pedido) => <PedidoCard key={pedido.id} pedido={pedido} />)}
                  </Coluna>
                )
              })}
              <Coluna numero={4} titulo={nomeDaEtapa.ENTREGUE} tarefa="Últimas entregas confirmadas." total={entregues.length} vazio="Nenhuma entrega nas últimas horas.">
                {entregues.map((pedido) => <EntregueCard key={pedido.id} pedido={pedido} />)}
              </Coluna>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

type ColunaProps = { numero: number; titulo: string; tarefa: string; total: number; vazio: string; children: React.ReactNode }

function Coluna({ numero, titulo, tarefa, total, vazio, children }: ColunaProps) {
  return (
    <section aria-labelledby={`etapa-${numero}`} className="min-w-0 rounded-2xl bg-painel p-3 sm:p-4">
      <div className="px-1 pb-4">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand font-primary text-sm font-black text-DarkNeutral">{numero}</span>
          <h2 id={`etapa-${numero}`} className="min-w-0 flex-1 font-primary text-lg font-bold text-white">{titulo}</h2>
          <span className="rounded-full bg-back px-3 py-0.5 text-sm font-bold text-amarelo">{total}</span>
        </div>
        <p className="mt-2 text-xs text-texto-suave">{tarefa}</p>
      </div>
      <div className="flex flex-col gap-3">
        {total === 0 ? <p className="rounded-xl border border-dashed border-white/10 px-3 py-6 text-center text-sm text-texto-suave">{vazio}</p> : children}
      </div>
    </section>
  )
}

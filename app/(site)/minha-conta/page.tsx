import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { CalendarDays, History, IdCard } from "lucide-react"
import DadosForm from "@/components/conta/dados-form"
import FotoPerfil from "@/components/conta/foto-perfil"
import LinhaPedido from "@/components/conta/linha-pedido"
import { PedidoAbertoResumido } from "@/components/conta/pedido-aberto"
import StatusDoPedido from "@/components/conta/status-do-pedido"
import { buscarPedidos, buscarPerfil } from "@/lib/conta"
import { buscarCatalogo } from "@/lib/montagem"
import { sincronizarPendentes } from "@/lib/pagamento"
import { buscarUsuarioLogado } from "@/lib/sessao"

export const metadata: Metadata = { title: "Minha Conta | MyPizzaGood" }

const cartao = "rounded-2xl bg-painel p-5 sm:p-7"
const titulo = "flex items-center gap-2.5 font-primary text-lg font-bold uppercase text-white"

export default async function MinhaContaPage() {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/login")
  await sincronizarPendentes(usuario.id)
  const [perfil, recentes, catalogo] = await Promise.all([buscarPerfil(usuario.id), buscarPedidos(usuario.id, 2), buscarCatalogo()])

  return (
    <>
      <section className="flex flex-col items-center gap-5 rounded-2xl bg-cartao p-5 text-center sm:flex-row sm:gap-7 sm:p-7 sm:text-left">
        <FotoPerfil avatarUrl={usuario.avatarUrl} />
        <div className="min-w-0">
          <h1 className="font-primary text-2xl font-black uppercase italic leading-tight text-white wrap-anywhere sm:text-4xl">{perfil.nome}</h1>
          <p className="mt-2 flex items-center justify-center gap-2 text-sm text-[#B5B5B5] sm:justify-start">
            <CalendarDays aria-hidden className="size-4 shrink-0" /> Membro desde {perfil.membroDesde}
          </p>
          <p className="mt-3 inline-block rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase text-DarkNeutral">
            {perfil.totalPedidos} {perfil.totalPedidos === 1 ? "pedido feito" : "pedidos feitos"}
          </p>
        </div>
      </section>

      <section aria-labelledby="dados" className={cartao}>
        <h2 id="dados" className={titulo}><IdCard aria-hidden className="size-5 text-brand" /> Dados pessoais</h2>
        <DadosForm nome={perfil.nome} email={perfil.email} telefone={perfil.telefone} cpfOculto={perfil.cpfOculto} />
      </section>

      <section aria-labelledby="recentes" className={cartao}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
          <h2 id="recentes" className={titulo}><History aria-hidden className="size-5 text-brand" /> Meus pedidos recentes</h2>
          <Link href="/minha-conta/pedidos" className="text-xs font-bold uppercase text-amarelo hover:underline">Ver todos</Link>
        </div>
        <ul className="mt-5 flex flex-col gap-3">
          <PedidoAbertoResumido catalogo={catalogo} temPedidos={recentes.length > 0} />
          {recentes.map((pedido) => (
            <LinhaPedido key={pedido.id} href={`/minha-conta/pedidos#pedido-${pedido.id}`} titulo={`Pedido #${pedido.id}`}
              detalhe={`${pedido.data} • ${pedido.totalItens} ${pedido.totalItens === 1 ? "item" : "itens"}`}
              fotos={pedido.itens[0]?.detalhe.fotos ?? []} totalCentavos={pedido.totalCentavos} status={<StatusDoPedido status={pedido.status} />} />
          ))}
        </ul>
      </section>
    </>
  )
}

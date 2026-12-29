import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import ListaPedidos from "@/components/admin/lista-pedidos"
import { Numeros, Titulo, Vazio } from "@/components/admin/partes"
import { buscarCliente } from "@/lib/admin"
import { formatarPreco } from "@/lib/pizza"
import { exigirAcesso } from "@/lib/sessao"

export const metadata: Metadata = { title: "Cliente | Admin MyPizzaGood" }

export default async function ClientePage({ params }: { params: Promise<{ id: string }> }) {
  await exigirAcesso("admin")
  const cliente = (await buscarCliente((await params).id)) ?? notFound()

  return (
    <>
      <Link href="/admin/clientes" className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-texto-suave hover:text-white"><ArrowLeft aria-hidden className="size-4" /> Clientes</Link>
      <Titulo titulo={cliente.nome} texto={`Cliente desde ${cliente.desde}`} />
      <Numeros itens={[
        { nome: "Pedidos", valor: String(cliente.totalPedidos), detalhe: "Sem contar os cancelados" },
        { nome: "Total em compras", valor: formatarPreco(cliente.gastoCentavos), detalhe: "Com a entrega" },
        { nome: "Pontos", valor: cliente.pontos.toLocaleString("pt-BR"), detalhe: "1 por real em pedidos entregues" },
      ]} />
      <div className="mt-8 grid grid-cols-1 items-start gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <section aria-labelledby="contato" className="rounded-xl bg-cartao p-5 text-sm text-texto-suave">
          <h2 id="contato" className="font-primary text-lg font-bold text-white">Contato</h2>
          <p className="mt-3 wrap-anywhere">{cliente.email}</p>
          <a href={`tel:+55${cliente.telefone.numero}`} className="mt-1 inline-block hover:text-white">{cliente.telefone.texto}</a>
          <h3 className="mt-5 font-bold text-white">Endereço</h3>
          {cliente.enderecos.map(({ id, texto }) => <p key={id} className="mt-2 whitespace-pre-line wrap-anywhere">{texto}</p>)}
          {cliente.enderecos.length === 0 && <p className="mt-2">Nenhum endereço cadastrado.</p>}
        </section>
        <section aria-labelledby="pedidos" className="min-w-0">
          <h2 id="pedidos" className="mb-4 font-primary text-xl font-bold text-white">Últimos pedidos</h2>
          {cliente.pedidos.length === 0 ? <Vazio>Este cliente ainda não fez pedidos.</Vazio> : <ListaPedidos pedidos={cliente.pedidos} />}
        </section>
      </div>
    </>
  )
}

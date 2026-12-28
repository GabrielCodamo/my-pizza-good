import type { Metadata } from "next"
import { redirect } from "next/navigation"
import AtualizarSozinho from "@/components/comum/atualizar-sozinho"
import AvisoEtapas from "@/components/conta/aviso-etapas"
import PedidoAberto from "@/components/conta/pedido-aberto"
import PedidoFeito from "@/components/conta/pedido-feito"
import { buscarPedidos } from "@/lib/conta"
import { buscarCatalogo } from "@/lib/montagem"
import { sincronizarPendentes } from "@/lib/pagamento"
import { buscarUsuarioLogado } from "@/lib/sessao"
import { estaEmAndamento } from "@/lib/situacao"

export const metadata: Metadata = { title: "Meus Pedidos | MyPizzaGood" }

export default async function MeusPedidosPage() {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/login")
  await sincronizarPendentes(usuario.id)
  const [pedidos, catalogo] = await Promise.all([buscarPedidos(usuario.id), buscarCatalogo()])

  const grupos = [
    { titulo: "Acompanhe agora", lista: pedidos.filter(({ status }) => estaEmAndamento(status)) },
    { titulo: "Pedidos anteriores", lista: pedidos.filter(({ status }) => !estaEmAndamento(status)) },
  ]

  return (
    <>
      {grupos[0].lista.length > 0 && <AtualizarSozinho segundos={10} emSegundoPlano />}
      <h1 className="font-primary text-3xl font-black text-white sm:text-4xl">Meus pedidos</h1>
      <AvisoEtapas pedidos={pedidos.map(({ id, status }) => ({ id, status }))} />
      <PedidoAberto catalogo={catalogo} temPedidos={pedidos.length > 0} />
      {grupos.map(({ titulo, lista }) => lista.length > 0 && (
        <div key={titulo} className="flex flex-col gap-4">
          <h2 className="font-primary text-xl font-bold text-white">{titulo}</h2>
          {lista.map((pedido) => <PedidoFeito key={pedido.id} pedido={pedido} />)}
        </div>
      ))}
    </>
  )
}

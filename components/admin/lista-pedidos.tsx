import { ChevronDown } from "lucide-react"
import StatusDoPedido from "@/components/conta/status-do-pedido"
import { nomeDaForma, nomeDoEncerramento } from "@/lib/nomes-pedido"
import type { PedidoDoPainel } from "@/lib/painel"
import { formatarPreco } from "@/lib/pizza"

// Só para consultar: quem muda as etapas é a equipe, no painel dela
export default function ListaPedidos({ pedidos, aberto = false }: { pedidos: PedidoDoPainel[]; aberto?: boolean }) {
  return (
    <ul className="flex flex-col gap-2">
      {pedidos.map((pedido) => (
        <li key={pedido.id}>
          <details open={aberto} className="group rounded-xl bg-cartao">
            <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-4 py-3 transition-colors hover:bg-cartao-claro sm:px-5 [&::-webkit-details-marker]:hidden">
              <strong className="w-16 font-primary text-white">#{pedido.id}</strong>
              <span className="min-w-0 flex-1 text-sm text-white wrap-anywhere">{pedido.cliente}</span>
              <span className="order-last w-full text-xs text-texto-suave sm:order-none sm:w-28">{pedido.quando}</span>
              <span className="sm:w-44"><StatusDoPedido status={pedido.status} /></span>
              <strong className="text-sm text-amarelo sm:w-28 sm:text-right">{formatarPreco(pedido.totalCentavos)}</strong>
              <ChevronDown aria-hidden className="ml-auto size-4 shrink-0 text-texto-suave transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid grid-cols-1 gap-5 border-t border-white/10 px-4 py-4 text-sm text-texto-suave sm:px-5 md:grid-cols-2">
              <ul className="flex flex-col gap-2">
                {pedido.itens.map((item) => (
                  <li key={item.id} className="text-white wrap-anywhere">
                    <strong className="text-amarelo">{item.quantidade}x</strong> {item.nome} <strong>({item.tamanho})</strong>
                    {item.extras.map(({ rotulo, valor }) => <span key={rotulo} className="block pl-6 text-xs text-texto-suave">{rotulo}: {valor}</span>)}
                  </li>
                ))}
              </ul>
              <div className="flex min-w-0 flex-col gap-2">
                <p>{nomeDaForma[pedido.formaPagamento]} • {pedido.pago ? "pago" : pedido.formaPagamento === "DINHEIRO" ? "pagamento na entrega" : "ainda não pago"}</p>
                {pedido.encerradoPor && <p>{nomeDoEncerramento[pedido.encerradoPor]}</p>}
                <p className="whitespace-pre-line wrap-anywhere">{pedido.enderecoEntrega}</p>
                <a href={`tel:+55${pedido.telefone.numero}`} className="w-fit hover:text-white">{pedido.telefone.texto}</a>
                {pedido.observacao && <p className="text-amarelo wrap-anywhere">Instruções: {pedido.observacao}</p>}
                {pedido.status === "CANCELADO" && pedido.pago && <p className="text-amarelo">Este pedido foi pago e depois cancelado. Confira no Stripe se o valor foi devolvido.</p>}
              </div>
            </div>
          </details>
        </li>
      ))}
    </ul>
  )
}

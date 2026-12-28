import { MapPin, MessageSquareText, Phone } from "lucide-react"
import AcoesPedido from "@/components/painel/acoes-pedido"
import StatusDoPedido from "@/components/conta/status-do-pedido"
import type { PedidoDoPainel } from "@/lib/painel"
import { formatarPreco } from "@/lib/pizza"

const nomeDaForma = { PIX: "PIX", CARTAO: "Cartão", DINHEIRO: "Dinheiro" }
const nomeDoEncerramento = { CODIGO: "Encerrado com o código do cliente", AVISO_DO_CLIENTE: "Cliente avisou que recebeu, e a equipe confirmou", SEM_CODIGO: "Encerrado pela equipe, sem código" }

export default function PedidoCard({ pedido, mostrarStatus = false }: { pedido: PedidoDoPainel; mostrarStatus?: boolean }) {
  const { id, status, itens, cliente, telefone, enderecoEntrega, observacao, formaPagamento, pago, totalCentavos, quando } = pedido
  const cobrar = !pago && status !== "ENTREGUE" && status !== "CANCELADO"

  return (
    <article aria-labelledby={`pedido-${id}`} className="rounded-xl bg-cartao p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 id={`pedido-${id}`} className="font-primary text-lg font-bold text-white">Pedido #{id}</h3>
        <span className="text-xs text-texto-suave">{quando}</span>
      </div>
      {mostrarStatus && <StatusDoPedido status={status} />}
      {mostrarStatus && pedido.encerradoPor && <p className="mt-1 text-xs text-texto-suave">{nomeDoEncerramento[pedido.encerradoPor]}</p>}

      <ul className="mt-3 flex flex-col gap-2.5">
        {itens.map((item) => (
          <li key={item.id} className="text-sm text-white wrap-anywhere">
            <strong className="text-amarelo">{item.quantidade}x</strong> {item.nome} <strong>({item.tamanho})</strong>
            {item.montada && <span className="text-xs text-brand"> montada</span>}
            {item.extras.map(({ rotulo, valor }) => <span key={rotulo} className="block pl-6 text-xs text-texto-suave">{rotulo}: {valor}</span>)}
          </li>
        ))}
      </ul>

      {observacao && (
        <p className="mt-3 flex gap-2 rounded-lg bg-amarelo/10 p-3 text-sm text-amarelo wrap-anywhere">
          <MessageSquareText aria-label="Instruções" className="mt-0.5 size-4 shrink-0" /> <span className="min-w-0">{observacao}</span>
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-3 text-sm text-texto-suave">
        <p className="font-bold text-white wrap-anywhere">{cliente}</p>
        <a href={`tel:+55${telefone.numero}`} className="flex w-fit items-center gap-2 hover:text-white"><Phone aria-hidden className="size-4 shrink-0" /> {telefone.texto}</a>
        <p className="flex gap-2"><MapPin aria-hidden className="mt-0.5 size-4 shrink-0" /> <span className="min-w-0 whitespace-pre-line wrap-anywhere">{enderecoEntrega}</span></p>
      </div>

      <p className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
        <span className={`text-sm font-bold ${pago ? "text-emerald-300" : "text-amarelo"}`}>
          {pago ? `Pago com ${nomeDaForma[formaPagamento]}` : cobrar ? "Cobrar na entrega" : nomeDaForma[formaPagamento]}
        </span>
        <span className="text-lg font-extrabold text-amarelo">{formatarPreco(totalCentavos)}</span>
      </p>
      <AcoesPedido id={id} status={status} pago={pago} podeEncerrarSemCodigo={pedido.podeEncerrarSemCodigo} clienteRecebeu={pedido.clienteRecebeu} />
    </article>
  )
}

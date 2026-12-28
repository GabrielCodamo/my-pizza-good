import { Bike, Check, ClipboardCheck, Flame, House } from "lucide-react"
import ConfirmarRecebimento from "@/components/conta/confirmar-recebimento"
import type { PedidoDaConta } from "@/lib/conta"
import { nomeDaEtapa } from "@/lib/situacao"

const ORDEM = ["RECEBIDO", "EM_PREPARO", "SAIU_PARA_ENTREGA", "ENTREGUE"] as const

const recado = {
  RECEBIDO: "A pizzaria já recebeu seu pedido e vai começar o preparo.",
  EM_PREPARO: "Sua pizza está sendo preparada.",
  SAIU_PARA_ENTREGA: "Quando a pizza chegar, diga o código a quem entregar. Se esquecer, toque em Já recebi.",
  ENTREGUE: "Pedido entregue. Bom apetite!",
}

// Mostra ao cliente a mesma etapa que a equipe marcou no painel
export default function EtapasDoPedido({ pedido }: { pedido: PedidoDaConta }) {
  const etapa = ORDEM.find((status) => status === pedido.status)
  if (!etapa) return null
  const atual = ORDEM.indexOf(etapa)

  const { horarios } = pedido
  const etapas = [
    { nome: nomeDaEtapa.RECEBIDO, horario: horarios.recebido, Icone: ClipboardCheck },
    { nome: nomeDaEtapa.EM_PREPARO, horario: horarios.preparo, Icone: Flame },
    { nome: nomeDaEtapa.SAIU_PARA_ENTREGA, horario: horarios.saiu, Icone: Bike },
    { nome: nomeDaEtapa.ENTREGUE, horario: horarios.entregue, Icone: House },
  ]

  return (
    <>
      <ol aria-label="Etapas do pedido" className="grid grid-cols-4">
        {etapas.map(({ nome, horario, Icone }, indice) => {
          const feita = indice < atual || pedido.status === "ENTREGUE"
          const agora = indice === atual && !feita
          return (
            <li key={nome} aria-current={agora ? "step" : undefined} className="relative flex min-w-0 flex-col items-center px-1 text-center">
              {indice > 0 && <span aria-hidden className={`absolute top-5 right-1/2 h-0.5 w-full ${indice <= atual ? "bg-brand" : "bg-white/10"}`} />}
              <span className={`relative flex size-10 items-center justify-center rounded-full ${feita ? "bg-brand text-DarkNeutral" : agora ? "bg-amarelo text-DarkNeutral" : "bg-botao text-texto-fraco"}`}>
                {feita ? <Check aria-hidden className="size-5" /> : <Icone aria-hidden className="size-5" />}
              </span>
              <span className={`mt-2 text-[11px] font-bold sm:text-xs ${feita || agora ? "text-white" : "text-texto-fraco"}`}>{nome}</span>
              {horario && indice <= atual && <span className="text-[11px] text-texto-suave">{horario}</span>}
            </li>
          )
        })}
      </ol>
      <p className="mt-5 text-center text-sm text-texto-suave">{recado[etapa]}</p>
      {pedido.status === "SAIU_PARA_ENTREGA" && <ConfirmarRecebimento pedidoId={pedido.id} codigo={pedido.codigoEntrega} avisouAs={pedido.avisouRecebimento} />}
    </>
  )
}

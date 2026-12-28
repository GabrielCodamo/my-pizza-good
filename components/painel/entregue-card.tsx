import { Check } from "lucide-react"
import type { EntregueRecente } from "@/lib/painel"
import { formatarPreco } from "@/lib/pizza"

// Resumo de um pedido que já terminou: os detalhes ficam em Encerrados
export default function EntregueCard({ pedido }: { pedido: EntregueRecente }) {
  return (
    <article aria-label={`Pedido ${pedido.id}`} className="flex items-center gap-3 rounded-xl bg-cartao p-3">
      <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-300/15 text-emerald-300"><Check className="size-4" /></span>
      <div className="min-w-0 flex-1">
        <h3 className="font-primary font-bold text-white">Pedido #{pedido.id}</h3>
        <p className="truncate text-xs text-texto-suave">{pedido.cliente}</p>
      </div>
      <p className="shrink-0 text-right text-xs text-texto-suave">{pedido.hora}<span className="block text-sm font-bold text-amarelo">{formatarPreco(pedido.totalCentavos)}</span></p>
    </article>
  )
}

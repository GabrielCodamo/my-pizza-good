import type { StatusPedido } from "@/lib/generated/prisma/enums"

// ABERTO não existe no banco: é o carrinho, que ainda não foi finalizado
const situacoes: Record<StatusPedido | "ABERTO", { texto: string; cor: string }> = {
  ABERTO: { texto: "Falta finalizar", cor: "text-amarelo" },
  AGUARDANDO_PAGAMENTO: { texto: "Aguardando pagamento", cor: "text-amarelo" },
  RECEBIDO: { texto: "Recebido", cor: "text-amarelo" },
  EM_PREPARO: { texto: "Em preparo", cor: "text-amarelo" },
  SAIU_PARA_ENTREGA: { texto: "Saiu para entrega", cor: "text-sky-300" },
  ENTREGUE: { texto: "Entregue", cor: "text-emerald-300" },
  CANCELADO: { texto: "Cancelado", cor: "text-brand" },
}

export default function StatusDoPedido({ status }: { status: keyof typeof situacoes }) {
  const { texto, cor } = situacoes[status]
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase ${cor}`}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" /> {texto}
    </span>
  )
}

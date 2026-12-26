import type { StatusPedido } from "@/lib/generated/prisma/enums"

// Por onde um pedido passa na pizzaria. O servidor só aceita estas mudanças
const etapas: Partial<Record<StatusPedido, { proxima?: StatusPedido; anterior?: StatusPedido; podeCancelar?: boolean }>> = {
  RECEBIDO: { proxima: "EM_PREPARO", podeCancelar: true },
  EM_PREPARO: { proxima: "SAIU_PARA_ENTREGA", anterior: "RECEBIDO", podeCancelar: true },
  SAIU_PARA_ENTREGA: { proxima: "ENTREGUE", anterior: "EM_PREPARO", podeCancelar: true },
  ENTREGUE: { anterior: "SAIU_PARA_ENTREGA" },
}

export const etapasDe = (status: StatusPedido) => etapas[status] ?? {}

export function mudancaPermitida(de: StatusPedido, para: StatusPedido) {
  const { proxima, anterior, podeCancelar } = etapasDe(de)
  return para === proxima || para === anterior || (para === "CANCELADO" && podeCancelar === true)
}

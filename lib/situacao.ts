import type { StatusPedido } from "@/lib/generated/prisma/enums"

// Os mesmos nomes para a equipe e para o cliente
export const nomeDaEtapa = {
  RECEBIDO: "Pedido recebido",
  EM_PREPARO: "No forno",
  SAIU_PARA_ENTREGA: "A caminho",
  ENTREGUE: "Entregue",
} satisfies Partial<Record<StatusPedido, string>>

type Etapa = { proxima?: StatusPedido; anterior?: StatusPedido; podeCancelar?: boolean }

// O que a equipe pode mudar livremente. ENTREGUE não está aqui: só com o código do cliente,
// com o aviso dele de que recebeu ou depois de HORAS_SEM_CODIGO na rua
const etapas: Partial<Record<StatusPedido, Etapa>> = {
  RECEBIDO: { proxima: "EM_PREPARO", podeCancelar: true },
  EM_PREPARO: { proxima: "SAIU_PARA_ENTREGA", anterior: "RECEBIDO", podeCancelar: true },
  SAIU_PARA_ENTREGA: { anterior: "EM_PREPARO", podeCancelar: true },
}

export const etapasDe = (status: StatusPedido): Etapa => etapas[status] ?? {}

export function mudancaPermitida(de: StatusPedido, para: StatusPedido) {
  if (typeof para !== "string") return false
  const { proxima, anterior, podeCancelar } = etapasDe(de)
  return para === proxima || para === anterior || (para === "CANCELADO" && podeCancelar === true)
}

// Sem código e sem o cliente avisar, a equipe pode encerrar depois deste tempo na rua
export const HORAS_SEM_CODIGO = 2
export const limiteSemCodigo = () => new Date(Date.now() - HORAS_SEM_CODIGO * 60 * 60 * 1000)

export const estaEmAndamento = (status: StatusPedido) => status !== "ENTREGUE" && status !== "CANCELADO"

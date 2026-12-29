import type { Pedido, PedidoItem } from "@/lib/generated/prisma/client"
import type { StatusPedido } from "@/lib/generated/prisma/enums"
import { mascaras } from "@/lib/cadastro"
import type { ItemDetalhado } from "@/lib/carrinho"
import { getPrisma } from "@/lib/prisma"
import { limiteSemCodigo } from "@/lib/situacao"

// O que a pizzaria vê. Só chame depois de conferir que a pessoa é da equipe ou do admin

const hora = (data: Date | null) => data?.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }) ?? null

const EM_ANDAMENTO: StatusPedido[] = ["RECEBIDO", "EM_PREPARO", "SAIU_PARA_ENTREGA"]
const ENCERRADOS: StatusPedido[] = ["ENTREGUE", "CANCELADO"]
const MAX_ENCERRADOS = 30

// Cancelado sem pagamento em PIX ou cartão foi só desistência no checkout: não é uma venda perdida
export const DESISTENCIA = { status: "CANCELADO", formaPagamento: { not: "DINHEIRO" }, pagoEm: null } as const
export const COM_ITENS_E_CLIENTE = { itens: { orderBy: { id: "asc" } }, usuario: { select: { nome: true, telefone: true } } } as const

export async function buscarPedidosDoPainel(encerrados: boolean) {
  const pedidos = await getPrisma().pedido.findMany({
    where: encerrados
      ? { status: { in: ENCERRADOS }, NOT: DESISTENCIA }
      : { status: { in: EM_ANDAMENTO } },
    // Em andamento: o que espera há mais tempo vem primeiro
    orderBy: { id: encerrados ? "desc" : "asc" },
    take: encerrados ? MAX_ENCERRADOS : undefined,
    include: COM_ITENS_E_CLIENTE,
  })
  return pedidos.map(paraPainel)
}

export function paraPainel({ id, status, formaPagamento, pagoEm, totalCentavos, enderecoEntrega, observacao, criadoEm, saiuEm, avisoRecebidoEm, encerradoPor, usuario, itens }: Pedido & { itens: PedidoItem[]; usuario: { nome: string; telefone: string } }) {
  return {
    id,
    status,
    formaPagamento,
    pago: pagoEm !== null,
    podeEncerrarSemCodigo: status === "SAIU_PARA_ENTREGA" && saiuEm !== null && saiuEm <= limiteSemCodigo(),
    clienteRecebeu: status === "SAIU_PARA_ENTREGA" ? hora(avisoRecebidoEm) : null,
    encerradoPor,
    totalCentavos,
    enderecoEntrega,
    observacao,
    cliente: usuario.nome,
    telefone: { texto: mascaras.telefone!(usuario.telefone), numero: usuario.telefone },
    quando: criadoEm.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
    itens: itens.map((item) => ({
      id: item.id,
      nome: item.nome,
      tamanho: item.tamanho,
      quantidade: item.quantidade,
      montada: item.montada,
      extras: item.extras as ItemDetalhado["extras"],
    })),
  }
}

const HORAS_ENTREGUES = 12

export async function buscarEntreguesRecentes() {
  const pedidos = await getPrisma().pedido.findMany({
    where: { status: "ENTREGUE", entregueEm: { gt: new Date(Date.now() - HORAS_ENTREGUES * 60 * 60 * 1000) } },
    orderBy: { entregueEm: "desc" },
    take: 8,
    select: { id: true, totalCentavos: true, entregueEm: true, usuario: { select: { nome: true } } },
  })
  return pedidos.map(({ id, totalCentavos, entregueEm, usuario }) => ({
    id,
    totalCentavos,
    cliente: usuario.nome,
    hora: hora(entregueEm),
  }))
}

export type EntregueRecente = Awaited<ReturnType<typeof buscarEntreguesRecentes>>[number]

export type PedidoDoPainel = Awaited<ReturnType<typeof buscarPedidosDoPainel>>[number]

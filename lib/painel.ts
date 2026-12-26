import type { StatusPedido } from "@/lib/generated/prisma/enums"
import { mascaras } from "@/lib/cadastro"
import type { ItemDetalhado } from "@/lib/carrinho"
import { getPrisma } from "@/lib/prisma"

// O que a pizzaria vê. Só chame depois de conferir que a pessoa é admin

const EM_ANDAMENTO: StatusPedido[] = ["RECEBIDO", "EM_PREPARO", "SAIU_PARA_ENTREGA"]
const ENCERRADOS: StatusPedido[] = ["ENTREGUE", "CANCELADO"]
const MAX_ENCERRADOS = 30

export async function buscarPedidosDoPainel(encerrados: boolean) {
  const pedidos = await getPrisma().pedido.findMany({
    // Cancelado sem pagamento em PIX ou cartão foi só desistência no checkout: não interessa à cozinha
    where: encerrados
      ? { status: { in: ENCERRADOS }, NOT: { status: "CANCELADO", formaPagamento: { not: "DINHEIRO" }, pagoEm: null } }
      : { status: { in: EM_ANDAMENTO } },
    // Em andamento: o que espera há mais tempo vem primeiro
    orderBy: { id: encerrados ? "desc" : "asc" },
    take: encerrados ? MAX_ENCERRADOS : undefined,
    include: { itens: { orderBy: { id: "asc" } }, usuario: { select: { nome: true, telefone: true } } },
  })

  return pedidos.map(({ id, status, formaPagamento, pagoEm, totalCentavos, enderecoEntrega, observacao, criadoEm, usuario, itens }) => ({
    id,
    status,
    formaPagamento,
    pago: pagoEm !== null,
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
  }))
}

export type PedidoDoPainel = Awaited<ReturnType<typeof buscarPedidosDoPainel>>[number]

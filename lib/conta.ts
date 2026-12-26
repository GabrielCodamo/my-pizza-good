import type { ItemDetalhado } from "@/lib/carrinho"
import { mascaras } from "@/lib/cadastro"
import { getPrisma } from "@/lib/prisma"

const NO_BRASIL = { timeZone: "America/Sao_Paulo" }

export async function buscarPerfil(usuarioId: string) {
  const { cpf, telefone, criadoEm, _count, ...usuario } = await getPrisma().usuario.findUniqueOrThrow({
    where: { id: usuarioId },
    select: { nome: true, email: true, cpf: true, telefone: true, criadoEm: true, _count: { select: { pedidos: true } } },
  })
  return {
    ...usuario,
    telefone: mascaras.telefone!(telefone),
    // O CPF completo não vai para o navegador
    cpfOculto: `***.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-**`,
    membroDesde: criadoEm.toLocaleDateString("pt-BR", { ...NO_BRASIL, month: "long", year: "numeric" }),
    totalPedidos: _count.pedidos,
  }
}

export async function buscarEndereco(usuarioId: string) {
  const endereco = await getPrisma().endereco.findFirst({
    where: { usuarioId },
    orderBy: { id: "asc" },
    select: { cep: true, rua: true, numero: true, complemento: true, bairro: true, cidade: true, estado: true },
  })
  return endereco && { ...endereco, cep: mascaras.cep!(endereco.cep), complemento: endereco.complemento ?? "" }
}

// Do mais novo para o mais antigo
export async function buscarPedidos(usuarioId: string, limite?: number) {
  const pedidos = await getPrisma().pedido.findMany({
    where: { usuarioId },
    orderBy: { id: "desc" },
    take: limite,
    include: { itens: { orderBy: { id: "asc" } } },
  })
  return pedidos.map(({ id, status, totalCentavos, criadoEm, itens }) => ({
    id,
    status,
    totalCentavos,
    data: criadoEm.toLocaleDateString("pt-BR", { ...NO_BRASIL, day: "2-digit", month: "short", year: "numeric" }),
    totalItens: itens.reduce((soma, { quantidade }) => soma + quantidade, 0),
    // No formato que o card do carrinho usa
    itens: itens.map((item) => ({
      id: item.id,
      item: { tipo: item.montada ? ("montada" as const) : ("pronta" as const), tamanho: item.tamanho, quantidade: item.quantidade },
      detalhe: {
        nome: item.nome,
        fotos: item.fotos,
        categorias: item.categorias,
        fatias: item.fatias ?? undefined,
        extras: item.extras as ItemDetalhado["extras"],
        preco: { atual: item.precoCentavos, antigo: null },
      } satisfies ItemDetalhado,
    })),
  }))
}

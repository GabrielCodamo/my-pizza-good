import { mascaras, soNumeros } from "@/lib/cadastro"
import type { Prisma } from "@/lib/generated/prisma/client"
import type { StatusPedido } from "@/lib/generated/prisma/enums"
import { COM_ITENS_E_CLIENTE, DESISTENCIA, paraPainel } from "@/lib/painel"
import { getPrisma } from "@/lib/prisma"

// O que o admin vê. Só chame depois de exigirAcesso("admin")

const NO_BRASIL = { timeZone: "America/Sao_Paulo" }
export const POR_PAGINA = 15

const EM_ANDAMENTO: StatusPedido[] = ["RECEBIDO", "EM_PREPARO", "SAIU_PARA_ENTREGA"]
// Sem os cancelados e os que ainda não foram pagos
const VENDIDOS: StatusPedido[] = [...EM_ANDAMENTO, "ENTREGUE"]

// Zero hora em Brasília (UTC-3 o ano todo)
function inicioDoDia(dia?: "01") {
  const hoje = new Date().toLocaleDateString("en-CA", NO_BRASIL)
  return new Date(`${dia ? hoje.slice(0, 8) + dia : hoje}T00:00:00-03:00`)
}

async function vendasDesde(data: Date) {
  const { _sum, _count } = await getPrisma().pedido.aggregate({
    where: { status: { in: VENDIDOS }, criadoEm: { gte: data } },
    _sum: { totalCentavos: true },
    _count: true,
  })
  return { total: _sum.totalCentavos ?? 0, pedidos: _count }
}

export async function buscarIndicadores() {
  const [hoje, mes, emAndamento] = await Promise.all([
    vendasDesde(inicioDoDia()),
    vendasDesde(inicioDoDia("01")),
    getPrisma().pedido.count({ where: { status: { in: EM_ANDAMENTO } } }),
  ])
  return { hoje, mes, emAndamento, ticketMedio: mes.pedidos ? Math.round(mes.total / mes.pedidos) : 0 }
}

export async function buscarPedidosAoVivo() {
  const pedidos = await getPrisma().pedido.findMany({ where: { status: { in: EM_ANDAMENTO } }, orderBy: { id: "desc" }, take: 6, include: COM_ITENS_E_CLIENTE })
  return pedidos.map(paraPainel)
}

const camposDaPizza = {
  id: true, nome: true, descricao: true, categoria: true, fotoUrl: true, emPromocao: true, ativo: true,
  tamanhos: { select: { tamanho: true, precoCentavos: true, precoPromocionalCentavos: true }, orderBy: { tamanho: "asc" } },
} as const

// Inclui as escondidas
export function buscarPizzasDoAdmin() {
  return getPrisma().pizza.findMany({ orderBy: { id: "asc" }, select: camposDaPizza })
}

export type PizzaDoAdmin = Awaited<ReturnType<typeof buscarPizzasDoAdmin>>[number]

export const filtrosDePedido = {
  todos: { nome: "Todos", where: {} },
  andamento: { nome: "Em andamento", where: { status: { in: EM_ANDAMENTO } } },
  entregues: { nome: "Entregues", where: { status: "ENTREGUE" } },
  cancelados: { nome: "Cancelados", where: { status: "CANCELADO" } },
} satisfies Record<string, { nome: string; where: Prisma.PedidoWhereInput }>

export type FiltroDePedido = keyof typeof filtrosDePedido

export async function buscarHistorico(filtro: FiltroDePedido, busca: string, pagina: number) {
  const numero = /^#?\d{1,9}$/.test(busca) ? Number(busca.replace("#", "")) : null
  const where: Prisma.PedidoWhereInput = {
    ...filtrosDePedido[filtro].where,
    NOT: DESISTENCIA,
    ...(numero !== null ? { id: numero } : busca && { usuario: { nome: { contains: busca, mode: "insensitive" } } }),
  }
  const { pedido } = getPrisma()
  const [total, pedidos] = await Promise.all([
    pedido.count({ where }),
    pedido.findMany({ where, orderBy: { id: "desc" }, skip: (pagina - 1) * POR_PAGINA, take: POR_PAGINA, include: COM_ITENS_E_CLIENTE }),
  ])
  return { total, pedidos: pedidos.map(paraPainel) }
}

// 1 ponto por real em pedidos entregues. É calculado na hora: ainda não há como trocar pontos
const pontos = (centavos: number) => Math.floor(centavos / 100)

const data = (valor: Date) => valor.toLocaleDateString("pt-BR", { ...NO_BRASIL, day: "2-digit", month: "2-digit", year: "numeric" })

async function somasPorCliente(ids: string[]) {
  const linhas = await getPrisma().pedido.groupBy({
    by: ["usuarioId", "status"],
    where: { usuarioId: { in: ids }, status: { in: VENDIDOS } },
    _sum: { totalCentavos: true },
    _count: true,
  })
  return (id: string) => {
    const doCliente = linhas.filter(({ usuarioId }) => usuarioId === id)
    const entregue = doCliente.find(({ status }) => status === "ENTREGUE")
    return {
      totalPedidos: doCliente.reduce((soma, { _count }) => soma + _count, 0),
      gastoCentavos: doCliente.reduce((soma, { _sum }) => soma + (_sum.totalCentavos ?? 0), 0),
      pontos: pontos(entregue?._sum.totalCentavos ?? 0),
    }
  }
}

// O CPF não é buscado: o admin não precisa dele
const camposDoCliente = { id: true, nome: true, email: true, telefone: true, criadoEm: true } as const

export async function buscarClientes(busca: string, pagina: number) {
  const numeros = soNumeros(busca)
  const contem = { contains: busca, mode: "insensitive" } as const
  const where: Prisma.UsuarioWhereInput = {
    acesso: "CLIENTE",
    ...(busca && { OR: [{ nome: contem }, { email: contem }, ...(numeros.length >= 4 ? [{ telefone: { contains: numeros } }] : [])] }),
  }
  const { usuario } = getPrisma()
  const [total, clientes] = await Promise.all([
    usuario.count({ where }),
    usuario.findMany({ where, orderBy: { criadoEm: "desc" }, skip: (pagina - 1) * POR_PAGINA, take: POR_PAGINA, select: camposDoCliente }),
  ])
  const somas = await somasPorCliente(clientes.map(({ id }) => id))
  return { total, clientes: clientes.map(({ criadoEm, telefone, ...cliente }) => ({ ...cliente, telefone: mascaras.telefone!(telefone), desde: data(criadoEm), ...somas(cliente.id) })) }
}

const MAX_PEDIDOS_DO_CLIENTE = 50

// null quando a conta não existe ou não é de cliente
export async function buscarCliente(id: string) {
  const cliente = await getPrisma().usuario.findFirst({
    where: { id, acesso: "CLIENTE" },
    select: {
      ...camposDoCliente,
      enderecos: { orderBy: { id: "asc" } },
      pedidos: { where: { NOT: DESISTENCIA }, orderBy: { id: "desc" }, take: MAX_PEDIDOS_DO_CLIENTE, include: COM_ITENS_E_CLIENTE },
    },
  })
  if (!cliente) return null
  const { criadoEm, telefone, enderecos, pedidos, ...resto } = cliente
  return {
    ...resto,
    telefone: { texto: mascaras.telefone!(telefone), numero: telefone },
    desde: data(criadoEm),
    enderecos: enderecos.map(({ id: chave, rua, numero, complemento, bairro, cidade, estado, cep }) => ({
      id: chave,
      texto: `${rua}, ${numero}${complemento ? ` - ${complemento}` : ""}\n${bairro} - ${cidade}/${estado}\nCEP ${mascaras.cep!(cep)}`,
    })),
    pedidos: pedidos.map(paraPainel),
    ...(await somasPorCliente([id]))(id),
  }
}

export async function buscarContasDaEquipe() {
  const contas = await getPrisma().usuario.findMany({ where: { acesso: "EQUIPE" }, orderBy: { criadoEm: "asc" }, select: { id: true, nome: true, email: true } })
  return contas.map(({ email, ...conta }) => ({ ...conta, usuario: email }))
}

export type ContaDaEquipe = Awaited<ReturnType<typeof buscarContasDaEquipe>>[number]

// O endereço da página pode vir com qualquer coisa
export const lerPagina = (texto?: string) => (/^[1-9]\d{0,5}$/.test(texto ?? "") ? Number(texto) : 1)
export const lerBusca = (texto?: string | string[]) => (typeof texto === "string" ? texto.trim().slice(0, 60) : "")

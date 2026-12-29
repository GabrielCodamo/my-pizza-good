import type { Categoria, Pizza, Tamanho } from "@/lib/pizza"
import { calcularPreco } from "@/lib/pizza"
import type { GrupoOpcao } from "@/lib/generated/prisma/enums"

// Regras do carrinho e da montagem. Sem acesso ao banco: usado em componentes de cliente

export const MAX_SABORES = 2
export const MAX_QUANTIDADE = 20

export type TamanhoMontagem = { tamanho: Tamanho; fatias: number; precoCentavos: number }
export type Opcao = {
  id: number
  grupo: GrupoOpcao
  nome: string
  descricao: string | null
  precoCentavos: number
  aceitaRecheio: boolean
}
export type Catalogo = { pizzas: Pizza[]; tamanhos: TamanhoMontagem[]; opcoes: Opcao[]; taxaEntregaCentavos: number }

export type Montagem = {
  tamanho: Tamanho
  massaId: number
  recheioId: number | null
  finalizacaoId: number | null
  /** Ids das pizzas escolhidas como sabor */
  sabores: number[]
}

// O carrinho guarda só as escolhas. Nome, foto e preço vêm sempre do banco
export type NovoItem =
  | { tipo: "pronta"; pizzaId: number; tamanho: Tamanho }
  | ({ tipo: "montada" } & Montagem)
export type ItemCarrinho = NovoItem & { quantidade: number }

// Itens com as mesmas escolhas têm a mesma chave e somam a quantidade
export function chaveDoItem(item: NovoItem) {
  return item.tipo === "pronta"
    ? `pronta-${item.pizzaId}-${item.tamanho}`
    : `montada-${item.tamanho}-${item.massaId}-${item.recheioId}-${item.finalizacaoId}-${item.sabores.toSorted((a, b) => a - b).join("+")}`
}

const TAMANHOS: readonly unknown[] = ["P", "M", "G", "GG"]
const inteiro = (valor: unknown): valor is number => Number.isInteger(valor)
const inteiroOuNulo = (valor: unknown) => valor === null || inteiro(valor)

function itemValido(valor: unknown): valor is ItemCarrinho {
  if (typeof valor !== "object" || valor === null) return false
  const item = valor as Record<string, unknown>
  if (!TAMANHOS.includes(item.tamanho) || !inteiro(item.quantidade) || item.quantidade < 1 || item.quantidade > MAX_QUANTIDADE) return false
  if (item.tipo === "pronta") return inteiro(item.pizzaId)
  return item.tipo === "montada" && inteiro(item.massaId) && inteiroOuNulo(item.recheioId) && inteiroOuNulo(item.finalizacaoId)
    && Array.isArray(item.sabores) && item.sabores.length >= 1 && item.sabores.length <= MAX_SABORES && item.sabores.every(inteiro)
}

// O texto vem do navegador e pode estar velho ou alterado: descarta o que não servir
export function lerItens(texto: string | null): ItemCarrinho[] {
  try {
    const itens: unknown = JSON.parse(texto ?? "[]")
    return Array.isArray(itens) ? itens.filter(itemValido) : []
  } catch {
    return []
  }
}

// null quando alguma escolha não está mais à venda
export function calcularMontagem(montagem: Montagem, { pizzas, tamanhos, opcoes }: Pick<Catalogo, "pizzas" | "tamanhos" | "opcoes">) {
  const opcao = (id: number | null, grupo: GrupoOpcao) => opcoes.find((item) => item.id === id && item.grupo === grupo)

  const tamanho = tamanhos.find((item) => item.tamanho === montagem.tamanho)
  const massa = opcao(montagem.massaId, "MASSA")
  const recheio = opcao(montagem.recheioId, "RECHEIO")
  const finalizacao = opcao(montagem.finalizacaoId, "FINALIZACAO")
  const sabores = montagem.sabores.flatMap((id) => pizzas.find((pizza) => pizza.id === id) ?? [])

  if (!tamanho || !massa || sabores.length !== montagem.sabores.length) return null
  if (massa.aceitaRecheio !== Boolean(recheio)) return null
  if (montagem.finalizacaoId !== null && !finalizacao) return null

  const total = [tamanho, massa, recheio, finalizacao].reduce((soma, item) => soma + (item?.precoCentavos ?? 0), 0)
  return { tamanho, massa, recheio, finalizacao, sabores, total }
}

export type ItemDetalhado = {
  nome: string
  fotos: string[]
  categorias: Categoria[]
  fatias?: number
  /** Só nas pizzas montadas: massa, recheio e finalização */
  extras: { rotulo: string; valor: string }[]
  preco: { atual: number; antigo: number | null }
}

export function detalharItem(item: NovoItem, catalogo: Catalogo): ItemDetalhado | null {
  if (item.tipo === "pronta") {
    const pizza = catalogo.pizzas.find(({ id }) => id === item.pizzaId)
    const preco = pizza && calcularPreco(pizza, item.tamanho)
    if (!pizza || !preco) return null
    return {
      nome: pizza.nome,
      fotos: [pizza.fotoUrl],
      categorias: [pizza.categoria],
      fatias: catalogo.tamanhos.find(({ tamanho }) => tamanho === item.tamanho)?.fatias,
      extras: [],
      preco,
    }
  }

  const montagem = calcularMontagem(item, catalogo)
  if (!montagem) return null
  const { tamanho, massa, recheio, finalizacao, sabores, total } = montagem
  return {
    nome: sabores.map(({ nome }) => nome).join(" + "),
    fotos: sabores.map(({ fotoUrl }) => fotoUrl),
    categorias: [...new Set(sabores.map(({ categoria }) => categoria))],
    fatias: tamanho.fatias,
    extras: [
      { rotulo: "Massa", valor: massa.nome },
      ...(recheio ? [{ rotulo: "Recheio da borda", valor: recheio.nome }] : []),
      ...(finalizacao ? [{ rotulo: "Finalização", valor: finalizacao.nome }] : []),
    ],
    preco: { atual: total, antigo: null },
  }
}

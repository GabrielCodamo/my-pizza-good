import type { Categoria, Tamanho } from "@/lib/generated/prisma/enums"

// Sem acesso ao banco: pode ser usado em componentes de cliente
export type { Categoria, Tamanho }

export type Pizza = {
  id: number
  nome: string
  descricao: string
  categoria: Categoria
  emPromocao: boolean
  fotoUrl: string
  tamanhos: { tamanho: Tamanho; precoCentavos: number; precoPromocionalCentavos: number | null }[]
}

export const TAMANHOS = ["P", "M", "G", "GG"] as const satisfies readonly Tamanho[]

export const nomeDaCategoria: Record<Categoria, string> = { SALGADA: "Salgada", DOCE: "Doce", VEGANA: "Vegana" }

export const corDaCategoria: Record<Categoria, string> = {
  SALGADA: "bg-brand text-white",
  DOCE: "bg-yellow-500 text-[#6A4E00]",
  VEGANA: "bg-emerald-400 text-[#003029]",
}

export function formatarPreco(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

export function tamanhoInicial(pizza: Pizza): Tamanho | undefined {
  return pizza.tamanhos.find((item) => item.tamanho === "M")?.tamanho ?? pizza.tamanhos[0]?.tamanho
}

// null quando a pizza não tem nenhum tamanho cadastrado
export function calcularPreco(pizza: Pizza, tamanho?: Tamanho) {
  const item = pizza.tamanhos.find((opcao) => opcao.tamanho === tamanho)
  if (!item) return null

  const promocional = pizza.emPromocao ? item.precoPromocionalCentavos : null
  return {
    atual: promocional ?? item.precoCentavos,
    antigo: promocional === null ? null : item.precoCentavos,
  }
}

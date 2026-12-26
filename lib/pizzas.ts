import { getPrisma } from "@/lib/prisma"

const camposDoSite = {
  id: true,
  nome: true,
  descricao: true,
  categoria: true,
  emPromocao: true,
  fotoUrl: true,
  tamanhos: {
    select: { tamanho: true, precoCentavos: true, precoPromocionalCentavos: true },
    orderBy: { tamanho: "asc" },
  },
} as const

// Menu: todas as pizzas ativas
export function buscarCardapio() {
  return getPrisma().pizza.findMany({
    where: { ativo: true },
    orderBy: { id: "asc" },
    select: camposDoSite,
  })
}

// Home: só as que estão em promoção
export function buscarPromocoes() {
  return getPrisma().pizza.findMany({
    where: { ativo: true, emPromocao: true },
    orderBy: { id: "asc" },
    select: camposDoSite,
  })
}

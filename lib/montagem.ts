import type { Catalogo } from "@/lib/carrinho"
import { buscarCardapio } from "@/lib/pizzas"
import { getPrisma } from "@/lib/prisma"

// Tudo o que o carrinho e o "Monte sua pizza" precisam para mostrar nomes e preços
export async function buscarCatalogo(): Promise<Catalogo> {
  const prisma = getPrisma()
  const [pizzas, tamanhos, opcoes] = await Promise.all([
    buscarCardapio(),
    prisma.tamanhoMontagem.findMany({ orderBy: { tamanho: "asc" } }),
    prisma.opcaoMontagem.findMany({
      where: { ativo: true },
      orderBy: [{ grupo: "asc" }, { ordem: "asc" }],
      select: { id: true, grupo: true, nome: true, descricao: true, precoCentavos: true, aceitaRecheio: true },
    }),
  ])
  return { pizzas, tamanhos, opcoes }
}

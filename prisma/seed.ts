import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { conexaoSegura } from "../lib/conexao"
import { PrismaClient } from "../lib/generated/prisma/client"
import type { Categoria, GrupoOpcao, Tamanho } from "../lib/generated/prisma/enums"

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: conexaoSegura(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "") }),
})

// Preço de cada tamanho, em centavos
const precos: Record<Tamanho, number> = { P: 5000, M: 7000, G: 9000, GG: 13000 }

// Desconto das pizzas em promoção
const DESCONTO = 0.1

type NovaPizza = {
  nome: string
  descricao: string
  categoria: Categoria
  fotoUrl: string
  emPromocao?: boolean
  tamanhos: Tamanho[]
}

const pizzas: NovaPizza[] = [
  {
    nome: "Margherita Classica",
    descricao: "Tomates San Marzano DOP, mussarela de búfala, manjericão fresco e azeite extra virgem.",
    categoria: "SALGADA",
    fotoUrl: "/image/Imagem.png",
    tamanhos: ["P", "M", "G", "GG"],
  },
  {
    nome: "Truffle Noir",
    descricao: "Base cremosa de trufa negra, cogumelos silvestres assados, queijo taleggio e tomilho.",
    categoria: "SALGADA",
    fotoUrl: "/image/Imagem2.png",
    tamanhos: ["P", "M", "G", "GG"],
  },
  {
    nome: "Pesto Verde",
    descricao: "Pesto de amêndoas caseiro, tomates secos ao sol, pinhões tostados e queijo feta vegano.",
    categoria: "VEGANA",
    fotoUrl: "/image/Imagem3.png",
    emPromocao: true,
    tamanhos: ["P", "M", "G", "GG"],
  },
  {
    nome: "Hazelnut Dream",
    descricao: "Creme de avelã com cacau cremoso, morangos orgânicos frescos e pistaches triturados.",
    categoria: "DOCE",
    fotoUrl: "/image/Imagem4.png",
    emPromocao: true,
    tamanhos: ["P", "M", "G", "GG"],
  },
  {
    nome: "Diavola Inferno",
    descricao: "Salame calabresa picante, ingrediente gourmet italiano, flocos de pimenta, garoa de mel e mussarela.",
    categoria: "SALGADA",
    fotoUrl: "/image/Imagem5.png",
    tamanhos: ["P", "M", "G", "GG"],
  },
  {
    nome: "Garden Harvest",
    descricao: "Pimentões assados, fitas de abobrinha, cebola roxa, azeitonas e creme de castanha de caju.",
    categoria: "VEGANA",
    fotoUrl: "/image/Imagem6.png",
    tamanhos: ["P", "M", "G", "GG"],
  },
  {
    nome: "Margherita Speciale",
    descricao: "Molho de tomate pelati, mozzarella de búfala fresca, manjericão selecionado e um fio de azeite trufado.",
    categoria: "SALGADA",
    fotoUrl: "/pizzas/margherita-speciale.jpg",
    emPromocao: true,
    tamanhos: ["P", "M", "G", "GG"],
  },
  {
    nome: "Pepperoni Rústico",
    descricao: "Fatias duplas de pepperoni artesanal curado, mozzarella fior di latte, cebola roxa assada e mel picante.",
    categoria: "SALGADA",
    fotoUrl: "/pizzas/pepperoni-rustico.jpg",
    emPromocao: true,
    tamanhos: ["P", "M", "G", "GG"],
  },
  {
    nome: "Quattro Formaggi",
    descricao: "Gorgonzola doce, parmesão curado 24 meses, provolone defumado e mozzarella sobre base branca.",
    categoria: "SALGADA",
    fotoUrl: "/pizzas/quattro-formaggi.jpg",
    emPromocao: true,
    tamanhos: ["P", "M", "G", "GG"],
  },
]

const fatias: Record<Tamanho, number> = { P: 4, M: 6, G: 8, GG: 12 }

// "Monte sua pizza": a ordem da lista é a ordem na tela
const opcoes: { grupo: GrupoOpcao; nome: string; descricao?: string; precoCentavos?: number; aceitaRecheio?: boolean }[] = [
  { grupo: "MASSA", nome: "Fina", descricao: "Leve e crocante" },
  { grupo: "MASSA", nome: "Grossa", descricao: "Alta e macia" },
  { grupo: "MASSA", nome: "Recheada", descricao: "Borda com recheio", precoCentavos: 1200, aceitaRecheio: true },
  { grupo: "RECHEIO", nome: "Catupiry" },
  { grupo: "RECHEIO", nome: "Cheddar" },
  { grupo: "RECHEIO", nome: "Cream cheese" },
  { grupo: "RECHEIO", nome: "Mussarela" },
  { grupo: "RECHEIO", nome: "Creme de castanha (vegano)" },
  { grupo: "RECHEIO", nome: "Chocolate" },
  { grupo: "RECHEIO", nome: "Doce de leite" },
  { grupo: "FINALIZACAO", nome: "Gergelim tostado", descricao: "Crocância e sabor amendoado", precoCentavos: 300 },
  { grupo: "FINALIZACAO", nome: "Alho e ervas finas", descricao: "Azeite, alho assado, alecrim e orégano", precoCentavos: 300 },
  { grupo: "FINALIZACAO", nome: "Parmesão gratinado", descricao: "Casquinha dourada de queijo", precoCentavos: 500 },
  { grupo: "FINALIZACAO", nome: "Açúcar e canela", descricao: "Combina com os sabores doces", precoCentavos: 300 },
]

async function main() {
  for (const { tamanhos, ...pizza } of pizzas) {
    await prisma.pizza.upsert({
      where: { nome: pizza.nome },
      // Já existe: não mexe, para não desfazer alterações feitas no banco
      update: {},
      create: {
        ...pizza,
        tamanhos: {
          create: tamanhos.map((tamanho) => ({
            tamanho,
            precoCentavos: precos[tamanho],
            precoPromocionalCentavos: pizza.emPromocao ? Math.round(precos[tamanho] * (1 - DESCONTO)) : null,
          })),
        },
      },
    })
  }
  for (const tamanho of Object.keys(precos) as Tamanho[]) {
    await prisma.tamanhoMontagem.upsert({
      where: { tamanho },
      update: {},
      create: { tamanho, fatias: fatias[tamanho], precoCentavos: precos[tamanho] },
    })
  }
  for (const [ordem, opcao] of opcoes.entries()) {
    await prisma.opcaoMontagem.upsert({
      where: { grupo_nome: { grupo: opcao.grupo, nome: opcao.nome } },
      update: {},
      create: { ...opcao, ordem },
    })
  }
  console.log(`${await prisma.pizza.count()} pizzas e ${await prisma.opcaoMontagem.count()} opções de montagem no banco`)
}

main()
  .catch((erro) => {
    console.error(erro)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())

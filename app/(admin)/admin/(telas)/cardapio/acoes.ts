"use server"

import { revalidatePath } from "next/cache"
import { jpegValido, LIMITE_PIZZA } from "@/lib/avatar"
import { lerPreco } from "@/lib/dinheiro"
import { Prisma } from "@/lib/generated/prisma/client"
import { nomeDaCategoria, TAMANHOS, type Categoria } from "@/lib/pizza"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { usuarioDaArea } from "@/lib/sessao"

type Resultado = { erro?: string }

const SEM_ACESSO = { erro: "Sua sessão terminou. Entre de novo no admin." }
const FALHOU = { erro: "Não deu para salvar agora. Tente de novo." }
const NAO_EXISTE = { erro: "Esta pizza não existe mais. Recarregue a página." }
const MAX_PRECO = 100_000

const texto = (form: FormData, campo: string) => {
  const valor = form.get(campo)
  return typeof valor === "string" ? valor.trim() : ""
}

function lerTamanhos(form: FormData, emPromocao: boolean) {
  const tamanhos = []
  for (const tamanho of TAMANHOS) {
    const [normal, promocional] = [texto(form, `preco-${tamanho}`), texto(form, `promo-${tamanho}`)]
    if (!normal && !promocional) continue
    const precoCentavos = lerPreco(normal)
    if (precoCentavos === null || precoCentavos < 100 || precoCentavos > MAX_PRECO) return `Confira o preço do tamanho ${tamanho}. Exemplo: 70,00`
    let precoPromocionalCentavos = promocional ? lerPreco(promocional) : null
    if (promocional && (precoPromocionalCentavos === null || precoPromocionalCentavos < 100 || precoPromocionalCentavos >= precoCentavos)) {
      // Sem promoção o campo fica escondido: um valor antigo que não serve mais é descartado
      if (!emPromocao) precoPromocionalCentavos = null
      else return `No tamanho ${tamanho}, o preço promocional precisa ser menor que o normal.`
    }
    tamanhos.push({ tamanho, precoCentavos, precoPromocionalCentavos })
  }
  if (tamanhos.length === 0) return "Preencha o preço de pelo menos um tamanho."
  if (emPromocao && tamanhos.every(({ precoPromocionalCentavos }) => precoPromocionalCentavos === null)) return "Para pôr em promoção, preencha pelo menos um preço promocional."
  return tamanhos
}

// Apaga a foto que ninguém mais usa. Pedidos antigos continuam mostrando a deles
async function limparFoto(url: string) {
  const id = url.match(/^\/foto\/([a-z0-9]+)$/)?.[1]
  if (!id) return
  const prisma = getPrisma()
  const [pizzas, itens] = await Promise.all([prisma.pizza.count({ where: { fotoUrl: url } }), prisma.pedidoItem.count({ where: { fotos: { has: url } } })])
  if (pizzas + itens === 0) await prisma.fotoPizza.deleteMany({ where: { id } })
}

// id null = pizza nova
export async function salvarPizza(id: number | null, form: FormData): Promise<Resultado> {
  if (!(await usuarioDaArea("admin"))) return SEM_ACESSO
  if ((id !== null && !Number.isInteger(id)) || !(form instanceof FormData)) return NAO_EXISTE

  const nome = texto(form, "nome")
  const descricao = texto(form, "descricao")
  const categoria = texto(form, "categoria")
  const emPromocao = form.get("emPromocao") === "on"
  if (nome.length < 3 || nome.length > 60) return { erro: "O nome precisa ter de 3 a 60 letras." }
  if (descricao.length < 5 || descricao.length > 300) return { erro: "Descreva os ingredientes em até 300 letras." }
  if (!Object.hasOwn(nomeDaCategoria, categoria)) return { erro: "Escolha a categoria." }
  const tamanhos = lerTamanhos(form, emPromocao)
  if (typeof tamanhos === "string") return { erro: tamanhos }

  const arquivo = form.get("foto")
  const imagem = arquivo instanceof File && arquivo.size > 0 ? new Uint8Array(await arquivo.arrayBuffer()) : null
  if (imagem && !jpegValido(imagem, LIMITE_PIZZA)) return { erro: "Não deu para usar essa foto. Escolha outra." }
  if (!imagem && id === null) return { erro: "Escolha uma foto para a pizza." }

  try {
    const fotoAntiga = await getPrisma().$transaction(async (tx) => {
      const antes = id === null ? null : await tx.pizza.findUniqueOrThrow({ where: { id }, select: { fotoUrl: true } })
      const foto = imagem && (await tx.fotoPizza.create({ data: { imagem }, select: { id: true } }))
      const fotoUrl = foto ? `/foto/${foto.id}` : antes!.fotoUrl
      const dados = { nome, descricao, categoria: categoria as Categoria, emPromocao, fotoUrl }
      if (id === null) await tx.pizza.create({ data: { ...dados, ativo: true, tamanhos: { create: tamanhos } } })
      else await tx.pizza.update({ where: { id }, data: { ...dados, tamanhos: { deleteMany: {}, create: tamanhos } } })
      return foto && antes ? antes.fotoUrl : null
    })
    if (fotoAntiga) await limparFoto(fotoAntiga).catch((erro) => registrarFalha("limpeza de foto", erro))
  } catch (erro) {
    if (erro instanceof Prisma.PrismaClientKnownRequestError) {
      if (erro.code === "P2002") return { erro: "Já existe uma pizza com este nome." }
      if (erro.code === "P2025") return NAO_EXISTE
    }
    registrarFalha("cardápio", erro)
    return FALHOU
  }
  revalidatePath("/admin", "layout")
  return {}
}

export async function mostrarPizza(id: number, ativo: boolean): Promise<Resultado> {
  if (!(await usuarioDaArea("admin"))) return SEM_ACESSO
  if (!Number.isInteger(id) || typeof ativo !== "boolean") return NAO_EXISTE
  try {
    const { count } = await getPrisma().pizza.updateMany({ where: { id }, data: { ativo } })
    revalidatePath("/admin", "layout")
    return count === 0 ? NAO_EXISTE : {}
  } catch (erro) {
    registrarFalha("cardápio", erro)
    return FALHOU
  }
}

export async function apagarPizza(id: number): Promise<Resultado> {
  if (!(await usuarioDaArea("admin"))) return SEM_ACESSO
  if (!Number.isInteger(id)) return NAO_EXISTE
  try {
    const { fotoUrl } = await getPrisma().pizza.delete({ where: { id }, select: { fotoUrl: true } })
    await limparFoto(fotoUrl).catch((erro) => registrarFalha("limpeza de foto", erro))
  } catch (erro) {
    if (erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === "P2025") return NAO_EXISTE
    registrarFalha("cardápio", erro)
    return FALHOU
  }
  revalidatePath("/admin", "layout")
  return {}
}

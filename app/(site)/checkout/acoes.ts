"use server"

import { detalharItem, lerItens, type ItemCarrinho } from "@/lib/carrinho"
import { buscarConfiguracao } from "@/lib/configuracao"
import { buscarEndereco, enderecoEmLinhas } from "@/lib/conta"
import type { FormaPagamento } from "@/lib/generated/prisma/enums"
import { podePedir } from "@/lib/limite"
import { buscarCatalogo } from "@/lib/montagem"
import { avisoDeFechada } from "@/lib/loja"
import { cancelarPendentes, criarPagamento } from "@/lib/pagamento"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { buscarUsuarioLogado } from "@/lib/sessao"
import { getStripe } from "@/lib/stripe"

const MAX_ITENS = 30
const FORMAS: readonly unknown[] = ["PIX", "CARTAO", "DINHEIRO"] satisfies FormaPagamento[]

export type NovoPedido = { itens: ItemCarrinho[]; forma: FormaPagamento; observacao: string; totalMostrado: number }
export type ResultadoPedido = { erro: string } | { pedidoId: number; clientSecret: string | null }

// Tudo o que chega do navegador pode ter sido alterado: os preços são sempre recalculados aqui
export async function fazerPedido({ itens: recebidos, forma, observacao, totalMostrado }: NovoPedido): Promise<ResultadoPedido> {
  const logado = await buscarUsuarioLogado()
  if (!logado) return { erro: "Sua sessão terminou. Entre de novo para fazer o pedido." }
  if (!FORMAS.includes(forma) || typeof observacao !== "string" || observacao.length > 200) return { erro: "Confira os dados do pedido." }

  const itens = lerItens(JSON.stringify(recebidos ?? null))
  if (itens.length === 0) return { erro: "Seu carrinho está vazio." }
  if (itens.length > MAX_ITENS || itens.length !== recebidos.length) return { erro: "Não deu para ler o carrinho. Volte e confira os itens." }

  const stripe = getStripe()
  if (forma !== "DINHEIRO" && !stripe) return { erro: "PIX e cartão ainda não estão disponíveis." }

  let pedidoId: number | undefined
  try {
    if (!(await podePedir(logado.id))) return { erro: "Muitos pedidos seguidos. Espere alguns minutos e tente de novo." }

    const prisma = getPrisma()
    const [catalogo, configuracao, endereco, usuario] = await Promise.all([
      buscarCatalogo(),
      buscarConfiguracao(),
      buscarEndereco(logado.id),
      prisma.usuario.findUniqueOrThrow({ where: { id: logado.id }, select: { nome: true, email: true, cpf: true } }),
    ])
    const fechada = avisoDeFechada(configuracao)
    if (fechada) return { erro: fechada }
    if (!configuracao.formasPagamento.includes(forma)) return { erro: "Essa forma de pagamento não está disponível. Recarregue a página e escolha outra." }
    if (!endereco) return { erro: "Cadastre um endereço de entrega primeiro." }

    const linhas = itens.flatMap((item) => {
      const detalhe = detalharItem(item, catalogo)
      return detalhe ? { item, detalhe } : []
    })
    if (linhas.length !== itens.length) return { erro: "Um dos itens não está mais disponível. Volte ao carrinho para remover." }

    const totalCentavos = linhas.reduce((soma, { item, detalhe }) => soma + detalhe.preco.atual * item.quantidade, catalogo.taxaEntregaCentavos)
    if (totalCentavos !== totalMostrado) return { erro: "Os preços mudaram. Recarregue a página para ver o valor atual." }

    await cancelarPendentes(logado.id)

    const pedido = await prisma.pedido.create({
      data: {
        usuarioId: logado.id,
        status: forma === "DINHEIRO" ? "RECEBIDO" : "AGUARDANDO_PAGAMENTO",
        formaPagamento: forma,
        totalCentavos,
        entregaCentavos: catalogo.taxaEntregaCentavos,
        enderecoEntrega: enderecoEmLinhas(endereco).join("\n"),
        observacao: observacao.trim() || null,
        itens: {
          create: linhas.map(({ item, detalhe }) => ({
            nome: detalhe.nome,
            fotos: detalhe.fotos,
            categorias: detalhe.categorias,
            tamanho: item.tamanho,
            fatias: detalhe.fatias,
            montada: item.tipo === "montada",
            extras: detalhe.extras,
            quantidade: item.quantidade,
            precoCentavos: detalhe.preco.atual,
          })),
        },
      },
      select: { id: true, totalCentavos: true },
    })
    pedidoId = pedido.id
    if (forma === "DINHEIRO" || !stripe) return { pedidoId, clientSecret: null }

    const pagamento = await criarPagamento(stripe, pedido, forma, usuario)
    await prisma.pedido.update({ where: { id: pedidoId }, data: { pagamentoStripe: pagamento.id } })
    return { pedidoId, clientSecret: forma === "CARTAO" ? pagamento.client_secret : null }
  } catch (erro) {
    registrarFalha("pedido", erro)
    // Sem cobrança aberta, o pedido não tem como ser pago
    if (pedidoId) await getPrisma().pedido.updateMany({ where: { id: pedidoId, pagamentoStripe: null }, data: { status: "CANCELADO" } }).catch(() => {})
    return { erro: "Não deu para abrir o pagamento agora. Tente de novo ou escolha outra forma." }
  }
}

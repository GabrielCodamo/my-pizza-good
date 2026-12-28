"use server"

import { randomInt } from "node:crypto"
import { revalidatePath } from "next/cache"
import type { StatusPedido } from "@/lib/generated/prisma/enums"
import { podeConferirCodigo } from "@/lib/limite"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { buscarUsuarioLogado } from "@/lib/sessao"
import { HORAS_SEM_CODIGO, limiteSemCodigo, mudancaPermitida } from "@/lib/situacao"

type Resultado = { erro?: string }

const SEM_ACESSO = "Sua conta não tem acesso ao painel."
const FALHOU = "Não deu para salvar agora. Tente de novo."

// Os horários que o cliente vê. Voltar uma etapa apaga o horário dela
function dadosDaEtapa(para: StatusPedido) {
  if (para === "RECEBIDO") return { preparoEm: null }
  if (para === "SAIU_PARA_ENTREGA") return { saiuEm: new Date(), codigoEntrega: String(randomInt(10_000)).padStart(4, "0") }
  return {}
}

export async function mudarSituacao(pedidoId: number, de: StatusPedido, para: StatusPedido): Promise<Resultado> {
  // Esconder o botão não basta: a permissão é conferida a cada mudança
  const usuario = await buscarUsuarioLogado()
  if (!usuario?.admin) return { erro: SEM_ACESSO }
  if (!Number.isInteger(pedidoId) || !mudancaPermitida(de, para)) return { erro: "Essa mudança não é permitida." }

  const emPreparo = para !== "EM_PREPARO" ? {} : de === "RECEBIDO" ? { preparoEm: new Date() } : { saiuEm: null, codigoEntrega: null, avisoRecebidoEm: null }
  try {
    // Só muda se o pedido ainda estiver como apareceu na tela: duas pessoas podem usar o painel juntas
    const { count } = await getPrisma().pedido.updateMany({ where: { id: pedidoId, status: de }, data: { status: para, ...dadosDaEtapa(para), ...emPreparo } })
    revalidatePath("/painel")
    return count === 0 ? { erro: "Este pedido já foi atualizado por outra pessoa." } : {}
  } catch (erro) {
    registrarFalha("painel", erro)
    return { erro: FALHOU }
  }
}

// O código aparece só para o cliente: quem entrega pergunta na porta
export async function concluirEntrega(pedidoId: number, codigo: string): Promise<Resultado> {
  const usuario = await buscarUsuarioLogado()
  if (!usuario?.admin) return { erro: SEM_ACESSO }
  if (!Number.isInteger(pedidoId) || typeof codigo !== "string" || !/^\d{4}$/.test(codigo)) return { erro: "Digite os 4 números do código." }

  try {
    if (!(await podeConferirCodigo(pedidoId))) return { erro: "Muitas tentativas. Espere 15 minutos ou peça ao cliente para marcar como recebido." }
    const { count } = await getPrisma().pedido.updateMany({
      where: { id: pedidoId, status: "SAIU_PARA_ENTREGA", codigoEntrega: codigo },
      data: { status: "ENTREGUE", entregueEm: new Date(), encerradoPor: "CODIGO" },
    })
    if (count === 0) return { erro: "Código não confere. Peça para o cliente olhar de novo em Meus Pedidos." }
    revalidatePath("/painel")
    return {}
  } catch (erro) {
    registrarFalha("painel", erro)
    return { erro: FALHOU }
  }
}

// O cliente avisou que recebeu: a equipe confere com quem entregou e encerra
export async function confirmarEntrega(pedidoId: number): Promise<Resultado> {
  const usuario = await buscarUsuarioLogado()
  if (!usuario?.admin) return { erro: SEM_ACESSO }
  if (!Number.isInteger(pedidoId)) return { erro: "Pedido não encontrado." }

  try {
    const { count } = await getPrisma().pedido.updateMany({
      // Se o cliente desfez o aviso enquanto isso, não encerra
      where: { id: pedidoId, status: "SAIU_PARA_ENTREGA", avisoRecebidoEm: { not: null } },
      data: { status: "ENTREGUE", entregueEm: new Date(), encerradoPor: "AVISO_DO_CLIENTE" },
    })
    revalidatePath("/painel")
    return count === 0 ? { erro: "O cliente desfez o aviso ou o pedido já foi atualizado." } : {}
  } catch (erro) {
    registrarFalha("painel", erro)
    return { erro: FALHOU }
  }
}

// Para o pedido não ficar parado quando o cliente não diz o código nem avisa
export async function encerrarSemCodigo(pedidoId: number): Promise<Resultado> {
  const usuario = await buscarUsuarioLogado()
  if (!usuario?.admin) return { erro: SEM_ACESSO }
  if (!Number.isInteger(pedidoId)) return { erro: "Pedido não encontrado." }

  try {
    const { count } = await getPrisma().pedido.updateMany({
      where: { id: pedidoId, status: "SAIU_PARA_ENTREGA", saiuEm: { lte: limiteSemCodigo() } },
      data: { status: "ENTREGUE", entregueEm: new Date(), encerradoPor: "SEM_CODIGO" },
    })
    revalidatePath("/painel")
    return count === 0 ? { erro: `Só dá para encerrar sem código ${HORAS_SEM_CODIGO} horas depois de sair para entrega.` } : {}
  } catch (erro) {
    registrarFalha("painel", erro)
    return { erro: FALHOU }
  }
}

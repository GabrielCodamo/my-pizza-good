"use server"

import { revalidatePath } from "next/cache"
import type { StatusPedido } from "@/lib/generated/prisma/enums"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { buscarUsuarioLogado } from "@/lib/sessao"
import { mudancaPermitida } from "@/lib/situacao"

export async function mudarSituacao(pedidoId: number, de: StatusPedido, para: StatusPedido): Promise<{ erro?: string }> {
  // Esconder o botão não basta: a permissão é conferida a cada mudança
  const usuario = await buscarUsuarioLogado()
  if (!usuario?.admin) return { erro: "Sua conta não tem acesso ao painel." }
  if (!Number.isInteger(pedidoId) || !mudancaPermitida(de, para)) return { erro: "Essa mudança não é permitida." }

  try {
    // Só muda se o pedido ainda estiver como apareceu na tela: duas pessoas podem usar o painel juntas
    const { count } = await getPrisma().pedido.updateMany({ where: { id: pedidoId, status: de }, data: { status: para } })
    revalidatePath("/painel")
    return count === 0 ? { erro: "Este pedido já foi atualizado por outra pessoa." } : {}
  } catch (erro) {
    registrarFalha("painel", erro)
    return { erro: "Não deu para salvar agora. Tente de novo." }
  }
}

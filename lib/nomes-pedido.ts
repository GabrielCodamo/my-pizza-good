import type { Encerramento, FormaPagamento } from "@/lib/generated/prisma/enums"

export const nomeDaForma: Record<FormaPagamento, string> = { PIX: "PIX", CARTAO: "Cartão", DINHEIRO: "Dinheiro" }
export const nomeDoEncerramento: Record<Encerramento, string> = {
  CODIGO: "Encerrado com o código do cliente",
  AVISO_DO_CLIENTE: "Cliente avisou que recebeu, e a equipe confirmou",
  SEM_CODIGO: "Encerrado pela equipe, sem código",
}

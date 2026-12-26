import Stripe from "stripe"

// As mensagens completas do Prisma e do Stripe podem trazer dados da pessoa.
// Do Stripe fica só o código do erro; do Prisma, a última linha
export function registrarFalha(onde: string, erro: unknown) {
  const motivo = erro instanceof Stripe.errors.StripeError
    ? [erro.type, erro.code, erro.requestId].filter(Boolean).join(" ")
    : erro instanceof Error ? erro.message.trim().split("\n").at(-1) : "erro desconhecido"
  console.error(`Falha no ${onde}:`, motivo)
}

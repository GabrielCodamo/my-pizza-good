import type Stripe from "stripe"
import type { Pedido } from "@/lib/generated/prisma/client"
import type { FormaPagamento } from "@/lib/generated/prisma/enums"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { getStripe, stripeEmTeste } from "@/lib/stripe"

// Quem decide se um pedido foi pago é sempre o Stripe, nunca o navegador do cliente

const VALIDADE_PIX_SEGUNDOS = 30 * 60

type PedidoPagavel = Pick<Pedido, "id" | "status" | "formaPagamento" | "pagamentoStripe" | "totalCentavos">
type Pagador = { nome: string; email: string; cpf: string }

const cancelavel = ({ status }: Stripe.PaymentIntent) => status !== "succeeded" && status !== "canceled" && status !== "processing"

// Abre a cobrança no Stripe. O PIX já volta com o QR Code; o cartão é digitado depois, direto no Stripe
export async function criarPagamento(stripe: Stripe, pedido: { id: number; totalCentavos: number }, forma: Exclude<FormaPagamento, "DINHEIRO">, pagador: Pagador) {
  const comum = {
    amount: pedido.totalCentavos,
    currency: "brl",
    description: `MyPizzaGood - pedido #${pedido.id}`,
    metadata: { pedidoId: String(pedido.id) },
  }
  if (forma === "CARTAO") return stripe.paymentIntents.create({ ...comum, allowed_payment_method_types: ["card"] })

  // Nos testes, os dados reais do cliente não saem do site
  const cobranca = stripeEmTeste()
    ? { name: "Cliente de Teste", email: "cliente@example.com", tax_id: "000.000.000-00" }
    : { name: pagador.nome, email: pagador.email, tax_id: pagador.cpf }
  return stripe.paymentIntents.create({
    ...comum,
    allowed_payment_method_types: ["pix"],
    payment_method_data: { type: "pix", billing_details: cobranca },
    payment_method_options: { pix: { expires_after_seconds: VALIDADE_PIX_SEGUNDOS } },
    confirm: true,
  })
}

// Pergunta ao Stripe como está o pagamento e atualiza o pedido. Pode rodar várias vezes sem problema
export async function sincronizarPagamento(pedido: PedidoPagavel) {
  const stripe = getStripe()
  if (pedido.status !== "AGUARDANDO_PAGAMENTO" || !pedido.pagamentoStripe || !stripe) return { status: pedido.status, pagamento: null }

  const pagamento = await stripe.paymentIntents.retrieve(pedido.pagamentoStripe)
  const mudar = async (dados: { status: "RECEBIDO"; pagoEm: Date } | { status: "CANCELADO" }) => {
    // Só muda se ainda estiver aguardando: o aviso do Stripe e a página podem chegar juntos
    await getPrisma().pedido.updateMany({ where: { id: pedido.id, status: "AGUARDANDO_PAGAMENTO" }, data: dados })
    return { status: dados.status, pagamento }
  }

  if (pagamento.status === "succeeded") {
    if (pagamento.amount_received === pedido.totalCentavos && pagamento.currency === "brl") return mudar({ status: "RECEBIDO", pagoEm: new Date() })
    console.error(`Pedido ${pedido.id}: valor pago diferente do total`)
  }
  if (pagamento.status === "canceled") return mudar({ status: "CANCELADO" })
  // PIX que venceu. Cancela também no Stripe, para não poder ser pago depois
  if (pedido.formaPagamento === "PIX" && pagamento.status === "requires_payment_method") {
    await stripe.paymentIntents.cancel(pagamento.id)
    return mudar({ status: "CANCELADO" })
  }
  return { status: pedido.status, pagamento }
}

const pendentes = (usuarioId: string) =>
  getPrisma().pedido.findMany({ where: { usuarioId, status: "AGUARDANDO_PAGAMENTO" }, orderBy: { id: "desc" }, take: 10 })

export async function sincronizarPendentes(usuarioId: string) {
  await Promise.all((await pendentes(usuarioId)).map((pedido) =>
    sincronizarPagamento(pedido).catch((erro) => registrarFalha("acompanhamento do pagamento", erro))))
}

// Para o painel: confere os pagamentos abertos na última hora, de qualquer cliente
export async function sincronizarRecentes() {
  const recentes = await getPrisma().pedido.findMany({
    where: { status: "AGUARDANDO_PAGAMENTO", pagamentoStripe: { not: null }, criadoEm: { gt: new Date(Date.now() - 60 * 60 * 1000) } },
    orderBy: { id: "desc" },
    take: 10,
  })
  await Promise.all(recentes.map((pedido) => sincronizarPagamento(pedido).catch((erro) => registrarFalha("pagamentos no painel", erro))))
}

// Ao fazer um pedido novo, os que ficaram sem pagar são cancelados
export async function cancelarPendentes(usuarioId: string) {
  const stripe = getStripe()
  for (const pedido of await pendentes(usuarioId)) {
    if (pedido.pagamentoStripe) {
      if (!stripe) continue
      const pagamento = await stripe.paymentIntents.retrieve(pedido.pagamentoStripe)
      if (cancelavel(pagamento)) await stripe.paymentIntents.cancel(pagamento.id)
      await sincronizarPagamento(pedido) // se foi pago nesse meio-tempo, continua valendo
    } else {
      await getPrisma().pedido.update({ where: { id: pedido.id }, data: { status: "CANCELADO" } })
    }
  }
}

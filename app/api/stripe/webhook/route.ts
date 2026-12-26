import type Stripe from "stripe"
import { sincronizarPagamento } from "@/lib/pagamento"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { getStripe } from "@/lib/stripe"

const EVENTOS = ["payment_intent.succeeded", "payment_intent.payment_failed", "payment_intent.canceled"]

// O Stripe chama este endereço quando um pagamento muda, mesmo com o cliente fora do site
export async function POST(request: Request) {
  const stripe = getStripe()
  const segredo = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !segredo) return new Response("Webhook não configurado", { status: 503 })

  let evento: Stripe.Event
  try {
    // A assinatura prova que o aviso veio do Stripe; sem ela, qualquer um poderia marcar um pedido como pago
    evento = stripe.webhooks.constructEvent(await request.text(), request.headers.get("stripe-signature") ?? "", segredo)
  } catch {
    return new Response("Assinatura inválida", { status: 400 })
  }
  if (!EVENTOS.includes(evento.type)) return new Response(null, { status: 204 })

  try {
    const { id } = evento.data.object as Stripe.PaymentIntent
    const pedido = await getPrisma().pedido.findUnique({ where: { pagamentoStripe: id } })
    if (pedido) await sincronizarPagamento(pedido)
  } catch (erro) {
    registrarFalha("aviso do Stripe", erro)
    return new Response("Falha ao atualizar o pedido", { status: 500 }) // o Stripe tenta de novo mais tarde
  }
  return new Response(null, { status: 204 })
}

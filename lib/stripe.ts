import Stripe from "stripe"

const globalForStripe = globalThis as unknown as { stripe?: Stripe }

// null enquanto as chaves não estiverem no .env: o site segue funcionando, só com dinheiro
export function getStripe() {
  const chave = process.env.STRIPE_SECRET_KEY
  if (!chave || !process.env.STRIPE_PUBLISHABLE_KEY) return null
  return (globalForStripe.stripe ??= new Stripe(chave, { maxNetworkRetries: 2, timeout: 20_000 }))
}

// Com chaves de teste nenhum dinheiro de verdade é movimentado
export const stripeEmTeste = () => /^(sk|rk)_test_/.test(process.env.STRIPE_SECRET_KEY ?? "")

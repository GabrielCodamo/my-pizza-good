import type { Metadata } from "next"
import { redirect } from "next/navigation"
import Checkout from "@/components/checkout/checkout"
import { buscarConfiguracao } from "@/lib/configuracao"
import { buscarEndereco, enderecoEmLinhas } from "@/lib/conta"
import { avisoDeFechada } from "@/lib/loja"
import { buscarCatalogo } from "@/lib/montagem"
import { buscarUsuarioLogado } from "@/lib/sessao"
import { getStripe, stripeEmTeste } from "@/lib/stripe"

export const metadata: Metadata = { title: "Finalizar pedido | MyPizzaGood" }

export default async function CheckoutPage() {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/login?pedido=1")
  const [catalogo, endereco, configuracao] = await Promise.all([buscarCatalogo(), buscarEndereco(usuario.id), buscarConfiguracao()])
  const stripeLigado = getStripe() !== null

  return (
    <main className="flex-1 w-full bg-back font-secondary">
      <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-20 sm:px-10 sm:pt-12">
        <h1 className="font-primary text-4xl font-black text-white sm:text-5xl">Finalizar pedido</h1>
        <p className="mt-2 text-sm text-texto-suave sm:text-base">Falta pouco para a sua pizza ir ao forno.</p>
        <Checkout catalogo={catalogo} nome={usuario.nome} endereco={endereco && enderecoEmLinhas(endereco)}
          formasAceitas={configuracao.formasPagamento} fechada={avisoDeFechada(configuracao)}
          // A chave publicável pode ir para o navegador; a secreta, nunca
          chaveStripe={stripeLigado ? process.env.STRIPE_PUBLISHABLE_KEY! : null} emTeste={stripeLigado && stripeEmTeste()} />
      </div>
    </main>
  )
}

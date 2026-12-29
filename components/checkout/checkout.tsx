"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import type { Stripe, StripeElementsOptionsMode } from "@stripe/stripe-js"
import { loadStripe } from "@stripe/stripe-js/pure"
import { ArrowRight, Banknote, CircleCheck, CreditCard, MapPin, Pencil, QrCode, ShoppingCart } from "lucide-react"
import { fazerPedido } from "@/app/(site)/checkout/acoes"
import { useResumoCarrinho, type ResumoCarrinho } from "@/components/carrinho/itens-do-carrinho"
import { guardarParaPagamento, restaurarCarrinho } from "@/components/carrinho/usar-carrinho"
import { botaoPrincipal, Cartao, Colunas, ResumoPedido } from "@/components/checkout/partes"
import type { Catalogo } from "@/lib/carrinho"
import type { FormaPagamento } from "@/lib/generated/prisma/enums"

type Props = {
  catalogo: Catalogo
  nome: string
  /** null = a pessoa ainda não tem endereço */
  endereco: string[] | null
  /** null = as chaves do Stripe não estão no .env */
  chaveStripe: string | null
  emTeste: boolean
  formasAceitas: FormaPagamento[]
  /** Aviso quando a loja não está aceitando pedidos; null = aberta */
  fechada: string | null
}

const formas: { forma: FormaPagamento; nome: string; Icone: typeof QrCode }[] = [
  { forma: "PIX", nome: "PIX", Icone: QrCode },
  { forma: "CARTAO", nome: "Cartão", Icone: CreditCard },
  { forma: "DINHEIRO", nome: "Dinheiro", Icone: Banknote },
]

const FALHA_CARTAO = "O formulário do cartão não abriu. Recarregue a página ou escolha outra forma de pagamento."

// O script do Stripe só é baixado aqui, e uma vez só
let stripeCarregado: Promise<Stripe | null> | undefined
const carregarStripe = (chave: string) => (stripeCarregado ??= loadStripe(chave))

const aparencia: StripeElementsOptionsMode["appearance"] = {
  theme: "night",
  variables: { colorPrimary: "#FF5352", colorBackground: "#1A1A1A", colorText: "#FFFFFF", colorDanger: "#FF5352", borderRadius: "6px" },
}

export default function Checkout(props: Props) {
  const resumo = useResumoCarrinho(props.catalogo)
  // Durante o pagamento o carrinho já foi guardado, mas a tela precisa continuar mostrando o pedido
  const [pagando, setPagando] = useState<ResumoCarrinho | null>(null)
  const atual = pagando ?? resumo

  if (!atual) return <p className="mt-10 text-texto-fraco">Carregando seu pedido...</p>
  if (atual.subtotal === 0) {
    return (
      <div className="mt-10 flex flex-col items-center gap-5 rounded-xl bg-cartao px-6 py-16 text-center">
        <ShoppingCart aria-hidden className="size-12 text-texto-inativo" />
        <p className="text-texto-suave">Não há nada no carrinho para pagar.</p>
        <Link href="/menu" className="rounded-lg bg-brand px-6 py-3 font-bold text-DarkNeutral transition-colors hover:bg-brand/85">Ver cardápio</Link>
      </div>
    )
  }

  return (
    <Elements
      stripe={props.chaveStripe ? carregarStripe(props.chaveStripe) : null}
      options={{ mode: "payment", amount: atual.total, currency: "brl", allowedPaymentMethodTypes: ["card"], locale: "pt-BR", appearance: aparencia }}
    >
      <Formulario {...props} resumo={atual} aoPagar={setPagando} />
    </Elements>
  )
}

function Formulario({ nome, endereco, chaveStripe, emTeste, formasAceitas, fechada, resumo, aoPagar }: Props & { resumo: ResumoCarrinho; aoPagar: (resumo: ResumoCarrinho | null) => void }) {
  const router = useRouter()
  const stripe = useStripe()
  const elements = useElements()
  const opcoes = formas.filter(({ forma }) => formasAceitas.includes(forma))
  const disponivel = (forma: FormaPagamento) => forma === "DINHEIRO" || chaveStripe !== null
  const [forma, setForma] = useState<FormaPagamento | undefined>(opcoes.find((opcao) => disponivel(opcao.forma))?.forma)
  const [observacao, setObservacao] = useState("")
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState("")
  const [cartaoFalhou, setCartaoFalhou] = useState(false)
  // Cartão recusado: a nova tentativa usa o mesmo pedido, se nada mudou
  const [aberto, setAberto] = useState<{ pedidoId: number; clientSecret: string; pedido: string } | null>(null)

  const linhas = resumo.linhas.flatMap(({ chave, item, detalhe }) => (detalhe ? [{ chave, item, detalhe }] : []))

  async function enviar() {
    if (!forma) return "Escolha uma forma de pagamento."
    const itens = resumo.linhas.map(({ item }) => item)
    const assinatura = JSON.stringify([itens, observacao, resumo.total])
    const cartao = forma === "CARTAO"

    if (cartao) {
      if (cartaoFalhou) return FALHA_CARTAO
      if (!stripe || !elements) return "O formulário do cartão ainda está carregando. Tente de novo."
      const { error } = await elements.submit()
      if (error) return error.message ?? "Confira os dados do cartão."
    }

    let pagamento = cartao && aberto?.pedido === assinatura ? aberto : null
    if (!pagamento) {
      const resultado = await fazerPedido({ itens, forma, observacao, totalMostrado: resumo.total })
      if ("erro" in resultado) return resultado.erro
      if (!cartao) {
        aoPagar(resumo)
        guardarParaPagamento(resultado.pedidoId)
        router.push(`/checkout/${resultado.pedidoId}`)
        return null
      }
      if (!resultado.clientSecret) return "Não deu para abrir o pagamento. Tente de novo."
      pagamento = { pedidoId: resultado.pedidoId, clientSecret: resultado.clientSecret, pedido: assinatura }
      setAberto(pagamento)
    }

    aoPagar(resumo)
    guardarParaPagamento(pagamento.pedidoId)
    // Os dados do cartão vão do navegador direto para o Stripe, sem passar por este site
    const { error } = await stripe!.confirmPayment({
      elements: elements!,
      clientSecret: pagamento.clientSecret,
      confirmParams: { return_url: `${window.location.origin}/checkout/${pagamento.pedidoId}` },
      redirect: "if_required",
    })
    if (error) {
      restaurarCarrinho(pagamento.pedidoId)
      aoPagar(null)
      return error.message ?? "O pagamento não foi aprovado. Tente outro cartão."
    }
    router.push(`/checkout/${pagamento.pedidoId}`)
    return null
  }

  async function aoEnviar() {
    setErro("")
    setEnviando(true)
    const falha = await enviar().catch(() => "Não deu para falar com o servidor. Confira em Meus Pedidos antes de tentar de novo.")
    // Se deu certo, o botão continua travado até a página do pedido abrir
    if (falha === null) return
    setErro(falha)
    setEnviando(false)
  }

  const paineis: Record<FormaPagamento, ReactNode> = {
    PIX: (
      <>
        <h3 className="font-primary font-bold text-white">Pagar com PIX</h3>
        <p className="mt-2 text-sm text-texto-suave">Clique em <strong className="text-white">Gerar QR Code do PIX</strong>, no resumo do pedido. O código para pagar aparece na próxima tela, e o pedido é confirmado sozinho quando o pagamento cair.</p>
      </>
    ),
    CARTAO: (
      <>
        {cartaoFalhou && <p role="alert" className="text-sm text-brand">{FALHA_CARTAO}</p>}
        <PaymentElement onReady={() => setCartaoFalhou(false)} onLoadError={() => setCartaoFalhou(true)} options={{ wallets: { applePay: "never", googlePay: "never" } }} />
        {emTeste && <p className="mt-4 text-xs text-texto-suave">Para testar: cartão 4242 4242 4242 4242, qualquer validade futura e qualquer CVC.</p>}
      </>
    ),
    DINHEIRO: (
      <>
        <h3 className="font-primary font-bold text-white">Pagar na entrega</h3>
        <p className="mt-2 text-sm text-texto-suave">Pague em dinheiro quando a pizza chegar. Se precisar de troco, avise nas instruções de entrega.</p>
      </>
    ),
  }

  return (
    <form onSubmit={(evento) => { evento.preventDefault(); if (!enviando) aoEnviar() }}>
      {emTeste && (
        <p className="mt-6 rounded-lg border border-amarelo/40 bg-amarelo/10 px-4 py-3 text-sm text-amarelo">Modo de teste: nenhum dinheiro de verdade é cobrado.</p>
      )}
      {fechada && <p role="status" className="mt-6 rounded-lg bg-amarelo px-4 py-3 text-sm font-bold text-DarkNeutral">{fechada}</p>}
      <Colunas
        resumo={
          <ResumoPedido linhas={linhas} entrega={resumo.entrega} total={resumo.total}>
            {erro && <p role="alert" className="mt-5 text-sm text-brand">{erro}</p>}
            <button type="submit" disabled={enviando || !endereco || !forma || fechada !== null} className={`mt-6 ${botaoPrincipal}`}>
              {enviando ? "Processando..." : <>{forma === "PIX" ? "Gerar QR Code do PIX" : "Fazer pedido"} <ArrowRight aria-hidden className="size-4" /></>}
            </button>
            {!endereco && <p className="mt-3 text-center text-xs text-texto-suave">Cadastre um endereço para continuar.</p>}
          </ResumoPedido>
        }
      >
        <Cartao icone={<MapPin className="size-4.5" />} titulo="Endereço de entrega"
          acao={<Link href="/minha-conta/endereco" className="flex items-center gap-1.5 text-brand hover:underline">{endereco ? "Editar" : "Cadastrar"} <Pencil aria-hidden className="size-3.5" /></Link>}>
          {endereco ? (
            <address className="text-sm not-italic text-texto-suave">
              <strong className="mb-1 block text-base font-medium text-white wrap-anywhere">{nome}</strong>
              {endereco.map((linha) => <span key={linha} className="block wrap-anywhere">{linha}</span>)}
            </address>
          ) : <p className="text-sm text-texto-suave">Você ainda não tem um endereço cadastrado.</p>}
          <label htmlFor="observacao" className="mt-5 mb-2 block text-[13px] text-texto-suave">Instruções de entrega (opcional)</label>
          <input id="observacao" value={observacao} onChange={(evento) => setObservacao(evento.target.value)} maxLength={200} autoComplete="off" placeholder="Ex.: deixar na portaria"
            className="h-12 w-full rounded-md bg-campo px-4 text-sm text-white outline-none ring-1 ring-transparent placeholder:text-texto-apagado focus:ring-brand" />
        </Cartao>

        <Cartao icone={<CreditCard className="size-4.5" />} titulo="Forma de pagamento">
          <fieldset disabled={enviando} className="grid min-w-0 auto-cols-fr grid-flow-col gap-2 sm:gap-3">
            <legend className="sr-only">Escolha como pagar</legend>
            {opcoes.map(({ forma: opcao, nome: rotulo, Icone }) => {
              const indisponivel = !disponivel(opcao)
              return (
                <label key={opcao}
                  className={`relative flex min-w-0 flex-col items-center gap-2 rounded-lg px-1 py-5 text-sm font-bold ring-1 transition-shadow has-focus-visible:ring-2 has-focus-visible:ring-white ${forma === opcao ? "bg-botao ring-brand" : "bg-back ring-transparent hover:ring-white/20"} ${indisponivel ? "cursor-not-allowed text-texto-inativo" : "cursor-pointer text-white"}`}>
                  <input type="radio" name="forma" value={opcao} checked={forma === opcao} disabled={indisponivel} onChange={() => { setForma(opcao); setErro("") }} className="sr-only" />
                  <Icone aria-hidden className="size-5" /> {rotulo}
                  {forma === opcao && <CircleCheck aria-hidden className="absolute top-2 right-2 size-4 text-brand" />}
                </label>
              )
            })}
          </fieldset>
          {opcoes.some((opcao) => !disponivel(opcao.forma)) && <p className="mt-4 text-sm text-amarelo">PIX e cartão ainda não estão disponíveis.</p>}
          {forma && <div className="mt-5 rounded-lg bg-back p-4 sm:p-6">{paineis[forma]}</div>}
        </Cartao>
      </Colunas>
    </form>
  )
}

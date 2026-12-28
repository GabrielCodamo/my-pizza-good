import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { CircleCheck, CircleX, CreditCard, MapPin, PackageCheck, QrCode } from "lucide-react"
import { CopiarCodigo, PedidoConfirmado, VoltarAoCheckout } from "@/components/checkout/acompanhar"
import AtualizarSozinho from "@/components/comum/atualizar-sozinho"
import { Cartao, Colunas, ResumoPedido } from "@/components/checkout/partes"
import AvisoEtapas from "@/components/conta/aviso-etapas"
import EtapasDoPedido from "@/components/conta/etapas-do-pedido"
import StatusDoPedido from "@/components/conta/status-do-pedido"
import { buscarPedido } from "@/lib/conta"
import type { FormaPagamento, StatusPedido } from "@/lib/generated/prisma/enums"
import { sincronizarPagamento } from "@/lib/pagamento"
import { registrarFalha } from "@/lib/registrar-falha"
import { buscarUsuarioLogado } from "@/lib/sessao"
import { estaEmAndamento } from "@/lib/situacao"
import { stripeEmTeste } from "@/lib/stripe"

export const metadata: Metadata = { title: "Seu pedido | MyPizzaGood" }

const nomeDaForma: Record<FormaPagamento, string> = { PIX: "PIX", CARTAO: "Cartão", DINHEIRO: "Dinheiro na entrega" }

const andamento: Partial<Record<StatusPedido, { titulo: string; texto: string }>> = {
  EM_PREPARO: { titulo: "Sua pizza está no forno!", texto: "Já estamos preparando o seu pedido." },
  SAIU_PARA_ENTREGA: { titulo: "Sua pizza está a caminho!", texto: "Deixe o código abaixo à mão." },
  ENTREGUE: { titulo: "Pedido entregue", texto: "Bom apetite!" },
}

export default async function PedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/login")
  const { id } = await params
  const pedido = /^\d{1,9}$/.test(id) ? await buscarPedido(usuario.id, Number(id)) : null
  if (!pedido) notFound()

  const { status, pagamento } = await sincronizarPagamento(pedido).catch((erro) => {
    registrarFalha("consulta do pagamento", erro)
    return { status: pedido.status, pagamento: null }
  })
  const aguardando = status === "AGUARDANDO_PAGAMENTO"
  const pix = pagamento?.next_action?.pix_display_qr_code

  let { titulo, texto } = andamento[status] ?? { titulo: "Pedido confirmado!", texto: "Recebemos o seu pedido e já vamos preparar." }
  let painel: ReactNode = <Situacao icone={<CircleCheck aria-hidden className="size-8 text-emerald-300" />}>
    {pedido.formaPagamento === "DINHEIRO" ? status === "ENTREGUE" ? "Pagamento em dinheiro, na entrega." : "Pague em dinheiro quando a pizza chegar." : "Pagamento aprovado."}
  </Situacao>

  if (status === "CANCELADO" && (pedido.pago || pedido.formaPagamento === "DINHEIRO")) {
    titulo = "Pedido cancelado"
    texto = "A pizzaria cancelou este pedido."
    painel = <Situacao icone={<CircleX aria-hidden className="size-8 text-brand" />}>
      {pedido.pago ? "Este pedido já estava pago. Fale com a pizzaria sobre a devolução do valor." : "Nada foi cobrado por este pedido."}
    </Situacao>
  } else if (status === "CANCELADO") {
    titulo = "Pedido cancelado"
    texto = "Nada foi cobrado por este pedido."
    painel = (
      <>
        <Situacao icone={<CircleX aria-hidden className="size-8 text-brand" />}>O pagamento não foi feito a tempo ou foi substituído por outro pedido.</Situacao>
        <VoltarAoCheckout pedidoId={pedido.id} texto="Tentar de novo" />
      </>
    )
  } else if (aguardando && pix?.data) {
    titulo = "Falta só pagar"
    texto = "Assim que o PIX cair, esta página avisa sozinha."
    painel = (
      <>
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start sm:gap-7">
          {/* eslint-disable-next-line @next/next/no-img-element -- imagem gerada pelo Stripe para este pagamento */}
          {pix.image_url_svg && <img src={pix.image_url_svg} alt="QR Code do PIX" width={180} height={180} className="size-45 shrink-0 rounded-lg bg-white p-2" />}
          <div className="w-full min-w-0">
            <h3 className="font-primary font-bold text-white">Pagar com PIX</h3>
            <p className="mt-2 text-sm text-texto-suave">Leia o QR Code no aplicativo do seu banco ou copie o código abaixo.</p>
            <CopiarCodigo codigo={pix.data} />
            {pix.expires_at && (
              <p className="text-xs text-texto-fraco">
                Vale até {new Date(pix.expires_at * 1000).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" })}
              </p>
            )}
          </div>
        </div>
        {stripeEmTeste() && pix.hosted_instructions_url && (
          <p className="mt-5 border-t border-white/10 pt-4 text-sm text-amarelo">
            Modo de teste: não pague de verdade.{" "}
            <a href={pix.hosted_instructions_url} target="_blank" rel="noreferrer" className="font-bold underline">Simular o pagamento no Stripe</a>
          </p>
        )}
        <VoltarAoCheckout pedidoId={pedido.id} texto="Escolher outra forma de pagamento" />
      </>
    )
  } else if (aguardando) {
    const processando = !pagamento || pagamento.status === "processing"
    titulo = processando ? "Confirmando o pagamento..." : "Pagamento não concluído"
    texto = processando ? "Isso costuma levar poucos segundos." : "O pedido só é confirmado depois do pagamento."
    painel = processando
      ? <Situacao icone={<CreditCard aria-hidden className="size-8 text-amarelo" />}>Estamos falando com o Stripe. Pode deixar esta página aberta.</Situacao>
      : <VoltarAoCheckout pedidoId={pedido.id} texto="Voltar e tentar de novo" />
  }

  return (
    <main className="flex-1 w-full bg-back font-secondary">
      {estaEmAndamento(status) && <AtualizarSozinho segundos={aguardando ? 5 : 10} emSegundoPlano />}
      {!aguardando && status !== "CANCELADO" && <PedidoConfirmado pedidoId={pedido.id} />}
      <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-20 sm:px-10 sm:pt-12">
        <div role="status">
          <h1 className="font-primary text-4xl font-black text-white sm:text-5xl">{titulo}</h1>
          <p className="mt-2 text-sm text-texto-suave sm:text-base">{texto}</p>
        </div>
        <div className="mt-5 empty:hidden"><AvisoEtapas pedidos={[{ id: pedido.id, status }]} /></div>
        <Colunas
          resumo={
            <ResumoPedido linhas={pedido.itens.map(({ id: chave, item, detalhe }) => ({ chave, item, detalhe }))} entrega={pedido.entregaCentavos} total={pedido.totalCentavos}>
              <Link href="/minha-conta/pedidos" className="mt-6 flex h-12 items-center justify-center rounded-md bg-botao font-bold text-white transition-colors hover:bg-[#404040]">Meus pedidos</Link>
            </ResumoPedido>
          }
        >
          {!aguardando && status !== "CANCELADO" && (
            <Cartao icone={<PackageCheck className="size-4.5" />} titulo="Acompanhe o pedido">
              <EtapasDoPedido pedido={{ ...pedido, status }} />
            </Cartao>
          )}
          <Cartao icone={pedido.formaPagamento === "PIX" ? <QrCode className="size-4.5" /> : <CreditCard className="size-4.5" />}
            titulo={`Pedido #${pedido.id}`} acao={<StatusDoPedido status={status} />}>
            <p className="mb-4 text-sm text-texto-suave">Forma de pagamento: <strong className="text-white">{nomeDaForma[pedido.formaPagamento]}</strong></p>
            <div className="rounded-lg bg-back p-4 sm:p-6">{painel}</div>
          </Cartao>
          <Cartao icone={<MapPin className="size-4.5" />} titulo="Entrega">
            <p className="text-sm whitespace-pre-line text-texto-suave wrap-anywhere">{pedido.enderecoEntrega}</p>
            {pedido.observacao && <p className="mt-3 text-sm text-texto-suave wrap-anywhere">Instruções: {pedido.observacao}</p>}
          </Cartao>
        </Colunas>
      </div>
    </main>
  )
}

function Situacao({ icone, children }: { icone: ReactNode; children: ReactNode }) {
  return <p className="flex items-center gap-4 text-sm text-white">{icone}<span>{children}</span></p>
}

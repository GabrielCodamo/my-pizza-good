import type { ReactNode } from "react"
import FotoPizza from "@/components/pizza/foto-pizza"
import type { ItemCarrinho, ItemDetalhado } from "@/lib/carrinho"
import { formatarPreco } from "@/lib/pizza"

// Partes visuais usadas ao fechar o pedido e na página dele

export function Cartao({ icone, titulo, acao, children }: { icone: ReactNode; titulo: string; acao?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-painel p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-back text-brand">{icone}</span>
        <h2 className="font-primary text-xl font-bold text-white sm:text-2xl">{titulo}</h2>
        {acao && <div className="ml-auto text-sm">{acao}</div>}
      </div>
      {children}
    </section>
  )
}

export function Colunas({ children, resumo }: { children: ReactNode; resumo: ReactNode }) {
  return (
    <div className="mt-8 grid grid-cols-1 items-start gap-6 sm:mt-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
      {resumo}
    </div>
  )
}

type Linha = { chave: string | number; item: Pick<ItemCarrinho, "tamanho" | "quantidade">; detalhe: ItemDetalhado }

export function ResumoPedido({ linhas, entrega, total, children }: { linhas: Linha[]; entrega: number; total: number; children?: ReactNode }) {
  return (
    <section aria-labelledby="resumo" className="rounded-xl bg-painel p-5 sm:p-7 lg:sticky lg:top-6">
      <h2 id="resumo" className="border-b border-white/10 pb-4 font-primary text-2xl font-bold text-white">Resumo do pedido</h2>
      <ul className="mt-5 flex flex-col gap-4">
        {linhas.map(({ chave, item, detalhe }) => (
          <li key={chave} className="flex items-start gap-3">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-back">
              <FotoPizza fotos={detalhe.fotos} alt="" sizes="48px" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-white wrap-anywhere">{item.quantidade}x {detalhe.nome}</span>
              <span className="block text-xs text-texto-suave">
                {item.tamanho} • <span className="capitalize">{detalhe.categorias.map((categoria) => categoria.toLowerCase()).join(" e ")}</span>
              </span>
              {detalhe.extras.map(({ rotulo, valor }) => <span key={rotulo} className="block text-xs text-texto-fraco">{rotulo}: {valor}</span>)}
            </span>
            <span className="shrink-0 text-sm font-bold text-amarelo">{formatarPreco(detalhe.preco.atual * item.quantidade)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-5 flex flex-col gap-2.5 border-t border-white/10 pt-5 text-sm text-texto-suave">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatarPreco(total - entrega)}</dd></div>
        <div className="flex justify-between"><dt>Taxa de entrega</dt><dd>{formatarPreco(entrega)}</dd></div>
      </dl>
      <p className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5 font-bold text-white">
        Total <span className="text-3xl font-extrabold text-amarelo">{formatarPreco(total)}</span>
      </p>
      {children}
    </section>
  )
}

export const botaoPrincipal = "flex min-h-13 w-full items-center justify-center gap-2 rounded-md bg-brand px-5 font-primary font-bold text-DarkNeutral transition-colors hover:bg-brand/85 cursor-pointer disabled:cursor-wait disabled:opacity-60"

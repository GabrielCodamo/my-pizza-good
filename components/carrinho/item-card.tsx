import { Minus, Plus, Trash2 } from "lucide-react"
import FotoPizza from "@/components/pizza/foto-pizza"
import { MAX_QUANTIDADE, type ItemCarrinho, type ItemDetalhado } from "@/lib/carrinho"
import { corDaCategoria, formatarPreco } from "@/lib/pizza"

type Props = {
  item: Pick<ItemCarrinho, "tipo" | "tamanho" | "quantidade">
  detalhe: ItemDetalhado
  /** Sem aoMudar e aoRemover o card só mostra o item: é assim nos pedidos já feitos */
  aoMudar?: (quantidade: number) => void
  aoRemover?: () => void
}

const etiqueta = "rounded-full px-3 py-1 text-[11px] font-semibold"
const botaoQuantidade = "flex size-9 items-center justify-center rounded-full text-white hover:text-brand cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"

export default function ItemCard({ item, detalhe, aoMudar, aoRemover }: Props) {
  const { nome, fotos, categorias, fatias, extras, preco } = detalhe

  return (
    <article className="flex gap-4 sm:gap-6 rounded-xl bg-cartao-claro p-4 sm:p-6">
      <div className="relative size-24 sm:size-36 shrink-0 overflow-hidden rounded-lg bg-campo">
        <FotoPizza fotos={fotos} alt={`Pizza ${nome}`} sizes="144px" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {item.tipo === "montada" && <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-brand">Montada por você</p>}
            <h2 className="font-primary font-bold text-lg sm:text-2xl leading-tight text-white">{nome}</h2>
          </div>
          {aoRemover && (
            <button type="button" aria-label={`Remover ${nome} do carrinho`} onClick={aoRemover}
              className="-mr-1 -mt-1 shrink-0 rounded-md p-1.5 text-[#FFB26B] hover:text-brand cursor-pointer transition-colors">
              <Trash2 aria-hidden className="size-5" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {categorias.map((categoria) => (
            <span key={categoria} className={`${etiqueta} capitalize ${corDaCategoria[categoria]}`}>{categoria.toLowerCase()}</span>
          ))}
          <span className={`${etiqueta} bg-back text-white`}>{item.tamanho}{fatias ? ` - ${fatias} fatias` : ""}</span>
        </div>
        {extras.length > 0 && (
          <dl className="flex flex-col gap-1 text-xs text-[#B5B5B5]">
            {extras.map(({ rotulo, valor }) => (
              <div key={rotulo} className="flex flex-wrap gap-x-1.5"><dt>{rotulo}:</dt><dd className="text-white">{valor}</dd></div>
            ))}
          </dl>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          {aoMudar ? <div role="group" aria-label={`Quantidade de ${nome}`} className="flex items-center rounded-full bg-back">
            <button type="button" aria-label="Diminuir" disabled={item.quantidade <= 1} onClick={() => aoMudar(item.quantidade - 1)} className={botaoQuantidade}>
              <Minus aria-hidden className="size-3.5" />
            </button>
            <span aria-live="polite" className="w-6 text-center text-sm font-bold text-white">{item.quantidade}</span>
            <button type="button" aria-label="Aumentar" disabled={item.quantidade >= MAX_QUANTIDADE} onClick={() => aoMudar(item.quantidade + 1)} className={botaoQuantidade}>
              <Plus aria-hidden className="size-3.5" />
            </button>
          </div> : <span className="text-sm text-texto-suave">Quantidade: {item.quantidade}</span>}
          <div className="flex flex-wrap items-baseline gap-x-2">
            {preco.antigo !== null && <s className="text-xs text-texto-fraco">{formatarPreco(preco.antigo * item.quantidade)}</s>}
            <span className="text-xl sm:text-2xl font-extrabold text-amarelo">{formatarPreco(preco.atual * item.quantidade)}</span>
          </div>
        </div>
      </div>
    </article>
  )
}

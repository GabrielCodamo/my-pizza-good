"use client"

import { Trash2 } from "lucide-react"
import ItemCard from "@/components/carrinho/item-card"
import { mudarQuantidade, remover, useCarrinho } from "@/components/carrinho/usar-carrinho"
import { chaveDoItem, detalharItem, TAXA_ENTREGA_CENTAVOS, type Catalogo } from "@/lib/carrinho"

// O carrinho com nomes, fotos e preços atuais. null enquanto a página ainda não leu o navegador
export function useResumoCarrinho(catalogo: Catalogo) {
  const itens = useCarrinho()
  if (!itens) return null

  const linhas = itens.map((item) => ({ item, chave: chaveDoItem(item), detalhe: detalharItem(item, catalogo) }))
  const subtotal = linhas.reduce((soma, { item, detalhe }) => soma + (detalhe ? detalhe.preco.atual * item.quantidade : 0), 0)
  const entrega = subtotal > 0 ? TAXA_ENTREGA_CENTAVOS : 0
  return { linhas, subtotal, entrega, total: subtotal + entrega }
}

export type ResumoCarrinho = NonNullable<ReturnType<typeof useResumoCarrinho>>

export default function ItensDoCarrinho({ linhas }: Pick<ResumoCarrinho, "linhas">) {
  return (
    <ul className="flex flex-col gap-5">
      {linhas.map(({ item, chave, detalhe }) => (
        <li key={chave}>
          {detalhe ? (
            <ItemCard item={item} detalhe={detalhe} aoMudar={(quantidade) => mudarQuantidade(chave, quantidade)} aoRemover={() => remover(chave)} />
          ) : (
            <div className="flex items-center justify-between gap-4 rounded-xl bg-cartao p-5 text-sm text-texto-fraco">
              Este item não está mais disponível e não entra no total.
              <button type="button" aria-label="Remover item indisponível" onClick={() => remover(chave)} className="text-brand cursor-pointer p-2">
                <Trash2 aria-hidden className="size-5" />
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

import { useSyncExternalStore } from "react"
import { chaveDoItem, lerItens, MAX_QUANTIDADE, type ItemCarrinho, type NovoItem } from "@/lib/carrinho"

// O carrinho fica salvo neste navegador, então funciona também sem login
const CHAVE = "mypizzagood:carrinho"

let texto: string | null = null
let itens: ItemCarrinho[] = []
let aviso: { id: number; mensagem: string } | null = null
const ouvintes = new Set<() => void>()
const notificar = () => ouvintes.forEach((ouvinte) => ouvinte())

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte)
  window.addEventListener("storage", ouvinte) // mudanças feitas em outra aba
  return () => {
    ouvintes.delete(ouvinte)
    window.removeEventListener("storage", ouvinte)
  }
}

function ler() {
  const atual = localStorage.getItem(CHAVE)
  if (atual !== texto) {
    texto = atual
    itens = lerItens(atual)
  }
  return itens
}

function salvar(novos: ItemCarrinho[]) {
  localStorage.setItem(CHAVE, JSON.stringify(novos))
  notificar()
}

export function adicionar(item: NovoItem, nome: string) {
  const atuais = ler()
  const chave = chaveDoItem(item)
  const existente = atuais.find((outro) => chaveDoItem(outro) === chave)
  if (existente && existente.quantidade >= MAX_QUANTIDADE) {
    aviso = { id: Date.now(), mensagem: `O limite é de ${MAX_QUANTIDADE} unidades por pizza` }
    return notificar()
  }
  aviso = { id: Date.now(), mensagem: `${nome} (${item.tamanho}) no carrinho` }
  salvar(existente
    ? atuais.map((outro) => (outro === existente ? { ...outro, quantidade: outro.quantidade + 1 } : outro))
    : [...atuais, { ...item, quantidade: 1 }])
}

export function mudarQuantidade(chave: string, quantidade: number) {
  if (quantidade < 1 || quantidade > MAX_QUANTIDADE) return
  salvar(ler().map((item) => (chaveDoItem(item) === chave ? { ...item, quantidade } : item)))
}

export function remover(chave: string) {
  salvar(ler().filter((item) => chaveDoItem(item) !== chave))
}

// Enquanto o pedido espera o pagamento, os itens saem do carrinho mas ficam guardados,
// para voltarem se a pessoa desistir ou o pagamento falhar
const PAGANDO = "mypizzagood:pagando"

function lerPagamento(): { pedidoId?: number; itens: ItemCarrinho[] } {
  try {
    const { pedidoId, itens } = JSON.parse(localStorage.getItem(PAGANDO) ?? "{}")
    return { pedidoId, itens: lerItens(JSON.stringify(itens ?? [])) }
  } catch {
    return { itens: [] }
  }
}

export function guardarParaPagamento(pedidoId: number) {
  localStorage.setItem(PAGANDO, JSON.stringify({ pedidoId, itens: ler() }))
  salvar([])
}

export function restaurarCarrinho(pedidoId: number) {
  const guardado = lerPagamento()
  if (guardado.pedidoId !== pedidoId) return
  const chaves = new Set(ler().map(chaveDoItem))
  localStorage.removeItem(PAGANDO)
  salvar([...ler(), ...guardado.itens.filter((item) => !chaves.has(chaveDoItem(item)))])
}

export function esquecerPagamento(pedidoId: number) {
  if (lerPagamento().pedidoId === pedidoId) localStorage.removeItem(PAGANDO)
}

export function fecharAviso() {
  aviso = null
  notificar()
}

// null enquanto a página ainda não leu o navegador
export const useCarrinho = () => useSyncExternalStore<ItemCarrinho[] | null>(assinar, ler, () => null)
export const useAvisoCarrinho = () => useSyncExternalStore(assinar, () => aviso, () => null)

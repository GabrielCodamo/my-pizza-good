"use client"

import { useOptimistic, useState, useTransition } from "react"
import Image from "next/image"
import { Pencil, Trash2 } from "lucide-react"
import { apagarPizza, mostrarPizza } from "@/app/(admin)/admin/(telas)/cardapio/acoes"
import EditorPizza from "@/components/admin/editor-pizza"
import Interruptor from "@/components/admin/interruptor"
import Janela from "@/components/admin/janela"
import { botaoCinza, botaoVermelho, Vazio } from "@/components/admin/partes"
import type { PizzaDoAdmin } from "@/lib/admin"
import { calcularPreco, corDaCategoria, formatarPreco, nomeDaCategoria, tamanhoInicial } from "@/lib/pizza"

export const SEM_CONEXAO = { erro: "Não deu para falar com o servidor. Tente de novo." }

export default function TabelaPizzas({ pizzas }: { pizzas: PizzaDoAdmin[] }) {
  const [editando, setEditando] = useState<PizzaDoAdmin | null>(null)
  const [apagando, setApagando] = useState<PizzaDoAdmin | null>(null)

  if (pizzas.length === 0) return <Vazio>Nenhuma pizza encontrada.</Vazio>
  return (
    <>
      <ul className="overflow-hidden rounded-xl bg-cartao">
        <li aria-hidden className="hidden border-b border-white/10 px-5 py-3 text-xs text-texto-fraco md:flex md:items-center md:gap-4">
          <span className="flex-1">Pizza</span><span className="w-24">Categoria</span><span className="w-28">Preço</span><span className="w-12 text-center">No site</span><span className="w-24 text-center">Ações</span>
        </li>
        {pizzas.map((pizza) => <Linha key={pizza.id} pizza={pizza} aoEditar={() => setEditando(pizza)} aoApagar={() => setApagando(pizza)} />)}
      </ul>
      {editando && <EditorPizza pizza={editando} aoFechar={() => setEditando(null)} />}
      {apagando && <Apagar pizza={apagando} aoFechar={() => setApagando(null)} />}
    </>
  )
}

function Linha({ pizza, aoEditar, aoApagar }: { pizza: PizzaDoAdmin; aoEditar: () => void; aoApagar: () => void }) {
  const [salvando, iniciar] = useTransition()
  const [ativo, mudarNaTela] = useOptimistic(pizza.ativo)
  const [erro, setErro] = useState("")
  const tamanho = tamanhoInicial(pizza)
  const preco = calcularPreco(pizza, tamanho)

  function alternar() {
    setErro("")
    iniciar(async () => {
      mudarNaTela(!ativo)
      const resultado = await mostrarPizza(pizza.id, !ativo).catch(() => SEM_CONEXAO)
      if (resultado.erro) setErro(resultado.erro)
    })
  }

  return (
    <li className="border-b border-white/5 px-4 py-3 last:border-0 sm:px-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:flex-nowrap">
        <div className="flex min-w-0 flex-1 basis-full items-center gap-3 md:basis-0">
          <span className={`relative size-12 shrink-0 overflow-hidden rounded-full bg-back ${ativo ? "" : "opacity-40 grayscale"}`}><Image src={pizza.fotoUrl} alt="" fill sizes="48px" className="object-cover" /></span>
          <div className="min-w-0">
            <h3 className={`text-sm font-bold wrap-anywhere ${ativo ? "text-white" : "text-texto-fraco"}`}>{pizza.nome}{pizza.emPromocao && <span className="ml-2 text-xs text-amarelo">promoção</span>}</h3>
            <p className="line-clamp-1 text-xs text-texto-fraco">{pizza.descricao}</p>
          </div>
        </div>
        <p className="shrink-0 md:w-24"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${corDaCategoria[pizza.categoria]}`}>{nomeDaCategoria[pizza.categoria]}</span></p>
        <p className="shrink-0 text-sm font-bold text-amarelo md:w-28">{preco ? formatarPreco(preco.atual) : "Sem preço"} <span className="text-xs font-normal text-texto-fraco">{tamanho}</span></p>
        <div className="ml-auto flex shrink-0 items-center md:ml-0 md:gap-4">
          <Interruptor ligado={ativo} disabled={salvando} rotulo={`Mostrar ${pizza.nome} no site`} aoMudar={alternar} />
          <div className="flex md:w-24 md:justify-center">
            <button type="button" aria-label={`Editar ${pizza.nome}`} onClick={aoEditar} className="flex size-11 items-center justify-center rounded-lg text-texto-suave transition-colors hover:bg-botao hover:text-white cursor-pointer"><Pencil aria-hidden className="size-4" /></button>
            <button type="button" aria-label={`Apagar ${pizza.nome}`} onClick={aoApagar} className="flex size-11 items-center justify-center rounded-lg text-texto-suave transition-colors hover:bg-botao hover:text-brand cursor-pointer"><Trash2 aria-hidden className="size-4" /></button>
          </div>
        </div>
      </div>
      {erro && <p role="alert" className="mt-2 text-sm text-brand">{erro}</p>}
    </li>
  )
}

function Apagar({ pizza, aoFechar }: { pizza: PizzaDoAdmin; aoFechar: () => void }) {
  const [salvando, iniciar] = useTransition()
  const [erro, setErro] = useState("")

  const rodar = (acao: () => Promise<{ erro?: string }>) => iniciar(async () => {
    const resultado = await acao().catch(() => SEM_CONEXAO)
    if (resultado.erro) setErro(resultado.erro)
    else aoFechar()
  })

  return (
    <Janela titulo={`Apagar ${pizza.nome}?`} aoFechar={aoFechar} className="max-w-md">
      <p className="mt-3 text-sm text-texto-suave">Isso não pode ser desfeito. Os pedidos antigos continuam mostrando esta pizza.{pizza.ativo && " Se ela só está em falta, esconda do site."}</p>
      {erro && <p role="alert" className="mt-3 text-sm text-brand">{erro}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" disabled={salvando} onClick={() => rodar(() => apagarPizza(pizza.id))} className={botaoVermelho}>Apagar</button>
        {pizza.ativo && <button type="button" disabled={salvando} onClick={() => rodar(() => mostrarPizza(pizza.id, false))} className={botaoCinza}>Só esconder</button>}
        <button type="button" disabled={salvando} onClick={aoFechar} className="min-h-11 px-3 text-sm font-bold text-texto-suave hover:text-white cursor-pointer">Cancelar</button>
      </div>
    </Janela>
  )
}

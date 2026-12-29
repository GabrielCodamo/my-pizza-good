"use client"

import { type ChangeEvent, type FormEvent, useEffect, useRef, useState, useTransition } from "react"
import { Camera } from "lucide-react"
import { salvarPizza } from "@/app/(admin)/admin/(telas)/cardapio/acoes"
import Janela from "@/components/admin/janela"
import { botaoCinza, botaoVermelho, entrada, rotulo } from "@/components/admin/partes"
import type { PizzaDoAdmin } from "@/lib/admin"
import { ERRO_FOTO, LADO_PIZZA, reduzirFoto, TIPOS_FOTO } from "@/lib/avatar"
import { precoParaCampo } from "@/lib/dinheiro"
import { corDaCategoria, nomeDaCategoria, TAMANHOS, type Categoria } from "@/lib/pizza"

// Sem pizza = cadastro de uma nova
export default function EditorPizza({ pizza, aoFechar }: { pizza?: PizzaDoAdmin; aoFechar: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [foto, setFoto] = useState<{ arquivo: Blob; previa: string } | null>(null)
  const [emPromocao, setEmPromocao] = useState(pizza?.emPromocao ?? false)
  const [erro, setErro] = useState("")
  const [salvando, iniciar] = useTransition()

  useEffect(() => () => { if (foto) URL.revokeObjectURL(foto.previa) }, [foto])

  async function escolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ""
    if (!arquivo) return
    try {
      const reduzida = await reduzirFoto(arquivo, LADO_PIZZA)
      setErro("")
      setFoto({ arquivo: reduzida, previa: URL.createObjectURL(reduzida) })
    } catch {
      setErro(ERRO_FOTO)
    }
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const form = new FormData(evento.currentTarget)
    if (foto) form.set("foto", foto.arquivo, "pizza.jpg")
    setErro("")
    iniciar(async () => {
      const resultado = await salvarPizza(pizza?.id ?? null, form).catch(() => ({ erro: "Não deu para falar com o servidor. Tente de novo." }))
      if (resultado.erro) setErro(resultado.erro)
      else aoFechar()
    })
  }

  const imagem = foto?.previa ?? pizza?.fotoUrl
  const preco = (tamanho: (typeof TAMANHOS)[number]) => pizza?.tamanhos.find((item) => item.tamanho === tamanho)

  return (
    <Janela titulo={pizza ? "Editar pizza" : "Nova pizza"} aoFechar={aoFechar} className="max-w-4xl">
      <form onSubmit={enviar} className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[17rem_minmax(0,1fr)] md:gap-8">
        <div>
          <p className={rotulo}>Foto</p>
          <button type="button" onClick={() => input.current?.click()} aria-label={imagem ? "Trocar foto" : "Escolher foto"}
            className="group relative mx-auto block aspect-square w-full max-w-68 overflow-hidden rounded-xl bg-campo ring-1 ring-white/10 outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer">
            {/* eslint-disable-next-line @next/next/no-img-element -- pode ser uma prévia local, ainda não enviada */}
            {imagem && <img src={imagem} alt="" className="size-full object-cover" />}
            <span className={`flex items-center justify-center gap-2 text-sm font-bold text-white ${imagem ? "absolute inset-x-0 bottom-0 bg-black/70 py-3" : "size-full flex-col text-texto-suave"}`}>
              <Camera aria-hidden className="size-5" /> {imagem ? "Trocar foto" : "Escolher foto"}
            </span>
          </button>
          <input ref={input} type="file" accept={TIPOS_FOTO} onChange={escolherFoto} hidden />
          <p className="mt-2 text-xs text-texto-fraco">A foto é cortada em quadrado, pelo centro. Use só fotos suas ou de uso livre.</p>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <label htmlFor="nome" className={rotulo}>Nome</label>
            <input id="nome" name="nome" required minLength={3} maxLength={60} defaultValue={pizza?.nome} autoComplete="off" className={entrada} />
          </div>
          <div>
            <label htmlFor="descricao" className={rotulo}>Ingredientes</label>
            <textarea id="descricao" name="descricao" required minLength={5} maxLength={300} rows={3} defaultValue={pizza?.descricao} className={`${entrada} h-auto resize-y py-2.5`} />
          </div>
          <fieldset className="min-w-0">
            <legend className={rotulo}>Categoria</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(nomeDaCategoria) as Categoria[]).map((categoria) => (
                <label key={categoria} className="cursor-pointer">
                  <input type="radio" name="categoria" value={categoria} required defaultChecked={(pizza?.categoria ?? "SALGADA") === categoria} className="peer sr-only" />
                  <span className={`flex min-h-11 items-center rounded-full px-5 text-sm font-bold opacity-40 ring-white ring-offset-2 ring-offset-cartao transition-opacity peer-checked:opacity-100 peer-checked:ring-2 hover:opacity-80 ${corDaCategoria[categoria]}`}>{nomeDaCategoria[categoria]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-11 items-center gap-3 text-sm text-white cursor-pointer">
            <input type="checkbox" name="emPromocao" checked={emPromocao} onChange={(evento) => setEmPromocao(evento.target.checked)} className="size-5 accent-brand cursor-pointer" />
            Em promoção: aparece na Home com o preço menor
          </label>
          <fieldset className="min-w-0">
            <legend className={rotulo}>Preços em reais. Deixe em branco o tamanho que você não vende.</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TAMANHOS.map((tamanho) => {
                const atual = preco(tamanho)
                return (
                  <div key={tamanho} className="min-w-0 rounded-lg bg-back p-3">
                    <label htmlFor={`preco-${tamanho}`} className="mb-1.5 block text-sm font-bold text-white">{tamanho}</label>
                    <input id={`preco-${tamanho}`} name={`preco-${tamanho}`} inputMode="decimal" maxLength={9} autoComplete="off" placeholder="70,00" defaultValue={atual && precoParaCampo(atual.precoCentavos)} className={entrada} />
                    {/* Escondido sem promoção, mas guardado para quando ela voltar */}
                    <div className={emPromocao ? "mt-3" : "hidden"}>
                      <label htmlFor={`promo-${tamanho}`} className="mb-1.5 block text-xs text-amarelo">Promocional</label>
                      <input id={`promo-${tamanho}`} name={`promo-${tamanho}`} inputMode="decimal" maxLength={9} autoComplete="off" placeholder="63,00" defaultValue={atual?.precoPromocionalCentavos ? precoParaCampo(atual.precoPromocionalCentavos) : undefined} className={entrada} />
                    </div>
                  </div>
                )
              })}
            </div>
          </fieldset>
          {erro && <p role="alert" className="text-sm text-brand">{erro}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={salvando} className={botaoVermelho}>{salvando ? "Salvando..." : pizza ? "Salvar mudanças" : "Adicionar ao cardápio"}</button>
            <button type="button" disabled={salvando} onClick={aoFechar} className={botaoCinza}>Cancelar</button>
          </div>
        </div>
      </form>
    </Janela>
  )
}

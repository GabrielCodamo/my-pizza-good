"use client"

import { useEffect, useRef, useState } from "react"
import { BellRing, Volume2, VolumeX } from "lucide-react"
import { mudarTitulo, somPedidoNovo, tocar } from "@/lib/som"

type Props = { recebidos: number[]; emAndamento: number[] }

// Avisa a equipe quando entra um pedido que ainda não estava na tela
export default function AvisoPedidos({ recebidos, emAndamento }: Props) {
  const [vistos, setVistos] = useState(emAndamento)
  const [comSom, setComSom] = useState(false)
  const audio = useRef<AudioContext | null>(null)

  const novos = recebidos.filter((id) => !vistos.includes(id))
  const chave = novos.join(",")

  useEffect(() => {
    if (!chave) return
    if (comSom && audio.current) tocar(audio.current, somPedidoNovo)
    // Com o painel em outra aba, o aviso aparece no nome dela
    const titulo = document.title
    mudarTitulo(`Pedido novo! #${chave.replaceAll(",", ", #")}`)
    return () => mudarTitulo(titulo)
  }, [chave, comSom])

  // O navegador só libera som depois de um clique
  function alternarSom() {
    audio.current ??= new AudioContext()
    setComSom(!comSom)
    if (!comSom) tocar(audio.current, somPedidoNovo)
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button type="button" aria-pressed={comSom} onClick={alternarSom} className="flex min-h-11 items-center gap-2 rounded-full bg-botao px-5 text-sm font-bold text-white transition-colors hover:bg-[#404040] cursor-pointer">
        {comSom ? <Volume2 aria-hidden className="size-4 text-amarelo" /> : <VolumeX aria-hidden className="size-4" />}
        {comSom ? "Som ligado" : "Ligar som"}
      </button>
      <div role="status" className="min-w-0 flex-1 basis-64">
        {novos.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-amarelo px-4 py-1 text-DarkNeutral">
            <BellRing aria-hidden className="size-5 shrink-0" />
            <p className="min-w-0 flex-1 text-sm font-bold wrap-anywhere">{novos.length === 1 ? "Pedido novo" : `${novos.length} pedidos novos`}: #{novos.join(", #")}</p>
            <button type="button" onClick={() => setVistos([...vistos, ...novos])} className="min-h-11 px-2 text-sm font-bold underline cursor-pointer">Ok, vi</button>
          </div>
        )}
      </div>
    </div>
  )
}

"use client"

import { useEffect, useRef, useState } from "react"
import { BellRing, Volume2, VolumeX } from "lucide-react"
import type { StatusPedido } from "@/lib/generated/prisma/enums"
import { estaEmAndamento } from "@/lib/situacao"
import { mudarTitulo, somNovaEtapa, tocar } from "@/lib/som"

type Situacoes = Record<number, StatusPedido>

const novidade: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: "aguardando pagamento",
  RECEBIDO: "recebido pela pizzaria",
  EM_PREPARO: "no forno",
  SAIU_PARA_ENTREGA: "a caminho",
  ENTREGUE: "entregue",
  CANCELADO: "cancelado",
}

// Avisa o cliente, com som, quando a equipe muda a etapa de um pedido
export default function AvisoEtapas({ pedidos }: { pedidos: { id: number; status: StatusPedido }[] }) {
  const atuais: Situacoes = Object.fromEntries(pedidos.map(({ id, status }) => [id, status]))
  const [vistas, setVistas] = useState(atuais)
  const [silenciado, setSilenciado] = useState(false)
  const [liberado, setLiberado] = useState(false)
  const audio = useRef<AudioContext | null>(null)

  // Pedido que acabou de entrar na lista: só avisa a partir da próxima etapa
  if (pedidos.some(({ id }) => !vistas[id])) setVistas({ ...atuais, ...vistas })

  const mudancas = pedidos.filter(({ id, status }) => vistas[id] && vistas[id] !== status)
  const chave = mudancas.map(({ id, status }) => `#${id} ${novidade[status]}`).join(", ")
  const comSom = liberado && !silenciado

  function prepararAudio() {
    if (!audio.current) {
      const contexto = new AudioContext()
      contexto.onstatechange = () => setLiberado(contexto.state === "running")
      audio.current = contexto
    }
    void audio.current.resume()
    return audio.current
  }

  // O navegador só libera som depois que a pessoa clica ou digita algo no site
  useEffect(() => {
    if (navigator.userActivation?.hasBeenActive) prepararAudio()
    document.addEventListener("click", prepararAudio)
    document.addEventListener("keydown", prepararAudio)
    return () => {
      document.removeEventListener("click", prepararAudio)
      document.removeEventListener("keydown", prepararAudio)
      void audio.current?.close()
      audio.current = null
    }
  }, [])

  useEffect(() => {
    if (!chave) return
    if (audio.current?.state === "running" && !silenciado) tocar(audio.current, somNovaEtapa)
    const titulo = document.title
    mudarTitulo(`Pedido ${chave}`)
    return () => mudarTitulo(titulo)
    // Ligar ou desligar o som não repete o aviso
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])

  function alternarSom() {
    setSilenciado(comSom)
    if (!comSom) tocar(prepararAudio(), somNovaEtapa)
  }

  if (!chave && !pedidos.some(({ status }) => estaEmAndamento(status))) return null

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" aria-pressed={comSom} onClick={alternarSom} className="flex min-h-11 items-center gap-2 rounded-full bg-botao px-5 text-sm font-bold text-white transition-colors hover:bg-[#404040] cursor-pointer">
        {comSom ? <Volume2 aria-hidden className="size-4 text-amarelo" /> : <VolumeX aria-hidden className="size-4" />}
        {comSom ? "Som ligado" : "Ligar som"}
      </button>
      <div role="status" className="min-w-0 flex-1 basis-64">
        {chave && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-amarelo px-4 py-1 text-DarkNeutral">
            <BellRing aria-hidden className="size-5 shrink-0" />
            <p className="min-w-0 flex-1 text-sm font-bold wrap-anywhere">{mudancas.length === 1 ? "Pedido" : "Pedidos"} {chave}</p>
            <button type="button" onClick={() => setVistas(atuais)} className="min-h-11 px-2 text-sm font-bold underline cursor-pointer">Ok, vi</button>
          </div>
        )}
      </div>
    </div>
  )
}

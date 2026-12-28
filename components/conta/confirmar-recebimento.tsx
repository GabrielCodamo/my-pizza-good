"use client"

import { useState, useTransition } from "react"
import { PackageCheck, Undo2 } from "lucide-react"
import { avisarRecebimento } from "@/app/(site)/minha-conta/acoes"

// O cliente diz o código a quem entrega ou avisa que recebeu. O aviso pode ser desfeito até a equipe encerrar
export default function ConfirmarRecebimento({ pedidoId, codigo, avisouAs }: { pedidoId: number; codigo: string | null; avisouAs: string | null }) {
  const [confirmando, setConfirmando] = useState(false)
  const [erro, setErro] = useState("")
  const [salvando, iniciar] = useTransition()

  function avisar(recebeu: boolean) {
    setErro("")
    iniciar(async () => {
      const resultado = await avisarRecebimento(pedidoId, recebeu).catch(() => ({ erro: "Não deu para falar com o servidor. Tente de novo." }))
      setConfirmando(false)
      if (resultado.erro) setErro(resultado.erro)
    })
  }

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amarelo/30 bg-back p-4">
      {codigo && (
        <p className="text-sm text-texto-suave">
          Diga este código a quem entregar
          <strong className="block font-primary text-3xl font-black tracking-[0.25em] text-amarelo">{codigo}</strong>
        </p>
      )}
      {avisouAs ? (
        <div className="min-w-0">
          <p role="status" className="text-sm font-bold text-emerald-300">Você avisou às {avisouAs} que recebeu.</p>
          <p className="text-sm text-texto-suave">A pizzaria vai confirmar e encerrar o pedido.</p>
          <button type="button" disabled={salvando} onClick={() => avisar(false)} className="mt-1 flex min-h-11 items-center gap-2 text-sm font-bold text-white underline cursor-pointer disabled:cursor-wait disabled:opacity-50">
            <Undo2 aria-hidden className="size-4" /> Cliquei sem querer
          </button>
        </div>
      ) : confirmando ? (
        <div role="group" aria-label="Confirmar recebimento">
          <p className="text-sm text-white">A pizza já está com você?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={salvando} onClick={() => avisar(true)} className="min-h-11 rounded-lg bg-brand px-4 text-sm font-bold text-DarkNeutral hover:bg-brand/85 cursor-pointer disabled:cursor-wait disabled:opacity-50">Sim, recebi</button>
            <button type="button" disabled={salvando} onClick={() => setConfirmando(false)} className="min-h-11 rounded-lg px-4 text-sm font-bold text-texto-suave hover:text-white cursor-pointer">Ainda não</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirmando(true)} className="flex min-h-11 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-bold text-DarkNeutral transition-colors hover:bg-brand/85 cursor-pointer">
          <PackageCheck aria-hidden className="size-4" /> Já recebi
        </button>
      )}
      {erro && <p role="alert" className="w-full text-sm text-brand">{erro}</p>}
    </div>
  )
}

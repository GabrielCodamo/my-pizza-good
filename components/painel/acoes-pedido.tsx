"use client"

import { useState, useTransition } from "react"
import { ArrowRight, Undo2 } from "lucide-react"
import CodigoEntrega from "@/components/painel/codigo-entrega"
import { mudarSituacao } from "@/app/(equipe)/painel/acoes"
import type { StatusPedido } from "@/lib/generated/prisma/enums"
import { etapasDe } from "@/lib/situacao"

const textoDaProxima: Partial<Record<StatusPedido, string>> = {
  EM_PREPARO: "Começar o preparo",
  SAIU_PARA_ENTREGA: "Saiu para entrega",
}

const discreto = "flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-texto-suave transition-colors hover:text-white cursor-pointer disabled:cursor-wait disabled:opacity-50"

type Props = { id: number; status: StatusPedido; pago: boolean; podeEncerrarSemCodigo: boolean; clienteRecebeu: string | null }

export default function AcoesPedido({ id, status, pago, podeEncerrarSemCodigo, clienteRecebeu }: Props) {
  const [salvando, iniciar] = useTransition()
  const [confirmando, setConfirmando] = useState(false)
  const [erro, setErro] = useState("")
  const { proxima, anterior, podeCancelar } = etapasDe(status)

  function mudar(para: StatusPedido) {
    setErro("")
    iniciar(async () => {
      const resultado = await mudarSituacao(id, status, para).catch(() => ({ erro: "Não deu para falar com o servidor. Tente de novo." }))
      setConfirmando(false)
      if (resultado.erro) setErro(resultado.erro)
    })
  }

  if (!proxima && !anterior && !podeCancelar) return null

  return (
    <div className="mt-4 border-t border-white/10 pt-3">
      {confirmando ? (
        <div role="group" aria-label={`Cancelar o pedido ${id}`}>
          <p className="text-sm text-white">
            Cancelar o pedido #{id}? Isso não pode ser desfeito.
            {pago && <strong className="mt-1 block text-amarelo">Ele já foi pago. Devolva o valor ao cliente pelo painel do Stripe.</strong>}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={salvando} onClick={() => mudar("CANCELADO")} className="min-h-11 rounded-lg bg-brand px-4 text-sm font-bold text-DarkNeutral hover:bg-brand/85 cursor-pointer disabled:opacity-50">Sim, cancelar</button>
            <button type="button" disabled={salvando} onClick={() => setConfirmando(false)} className={discreto}>Não</button>
          </div>
        </div>
      ) : (
        <>
          {proxima && (
            <button type="button" disabled={salvando} onClick={() => mudar(proxima)}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-bold text-DarkNeutral transition-colors hover:bg-brand/85 cursor-pointer disabled:cursor-wait disabled:opacity-50">
              {textoDaProxima[proxima]} <ArrowRight aria-hidden className="size-4" />
            </button>
          )}
          {status === "SAIU_PARA_ENTREGA" && <CodigoEntrega id={id} pago={pago} podeEncerrarSemCodigo={podeEncerrarSemCodigo} clienteRecebeu={clienteRecebeu} />}
          <div className="mt-1 flex flex-wrap justify-between">
            {anterior ? <button type="button" disabled={salvando} onClick={() => mudar(anterior)} className={discreto}><Undo2 aria-hidden className="size-3.5" /> Voltar etapa</button> : <span />}
            {podeCancelar && <button type="button" disabled={salvando} onClick={() => setConfirmando(true)} className={discreto}>Cancelar pedido</button>}
          </div>
        </>
      )}
      {erro && <p role="alert" className="mt-2 text-sm text-brand">{erro}</p>}
    </div>
  )
}

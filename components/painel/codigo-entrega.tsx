"use client"

import { type FormEvent, useState, useTransition } from "react"
import { concluirEntrega, confirmarEntrega, encerrarSemCodigo } from "@/app/(equipe)/painel/acoes"

type Props = { id: number; pago: boolean; podeEncerrarSemCodigo: boolean; clienteRecebeu: string | null }

// A equipe digita o código que o cliente disse na porta ou confirma o aviso dele de que recebeu
export default function CodigoEntrega({ id, pago, podeEncerrarSemCodigo, clienteRecebeu }: Props) {
  const [codigo, setCodigo] = useState("")
  const [erro, setErro] = useState("")
  const [confirmando, setConfirmando] = useState(false)
  const [salvando, iniciar] = useTransition()

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (codigo.length !== 4) return setErro("Digite os 4 números do código.")
    encerrar(() => concluirEntrega(id, codigo))
  }

  function encerrar(acao: () => Promise<{ erro?: string }>) {
    setErro("")
    iniciar(async () => {
      const resultado = await acao().catch(() => ({ erro: "Não deu para falar com o servidor. Tente de novo." }))
      if (resultado.erro) setErro(resultado.erro)
    })
  }

  return (
    <form onSubmit={enviar} noValidate>
      {clienteRecebeu && (
        <div role="status" className="mb-4 rounded-lg bg-emerald-300/10 p-3">
          <p className="text-sm font-bold text-emerald-300">Cliente disse que recebeu às {clienteRecebeu}</p>
          <p className="mt-1 text-xs text-texto-suave">{pago ? "Confira com quem entregou." : "Confira com quem entregou se a pizza chegou e se o pagamento foi recebido."}</p>
          <button type="button" disabled={salvando} onClick={() => encerrar(() => confirmarEntrega(id))} className="mt-3 min-h-11 w-full rounded-lg bg-brand px-4 text-sm font-bold text-DarkNeutral transition-colors hover:bg-brand/85 cursor-pointer disabled:cursor-wait disabled:opacity-50">Confirmar entrega</button>
        </div>
      )}
      <label htmlFor={`codigo-${id}`} className="block text-xs text-texto-suave">Código que o cliente informar</label>
      <div className="mt-2 flex gap-2">
        <input id={`codigo-${id}`} value={codigo} onChange={(evento) => { setCodigo(evento.target.value.replace(/\D/g, "").slice(0, 4)); setErro("") }}
          inputMode="numeric" autoComplete="off" placeholder="0000" aria-invalid={Boolean(erro)} aria-describedby={`erro-codigo-${id}`}
          className="h-11 w-24 min-w-0 rounded-lg border border-white/10 bg-campo text-center text-lg font-bold tracking-[0.25em] text-white outline-none placeholder:text-texto-inativo focus:border-brand" />
        <button type="submit" disabled={salvando} className="min-h-11 flex-1 rounded-lg bg-brand px-3 text-sm font-bold text-DarkNeutral transition-colors hover:bg-brand/85 cursor-pointer disabled:cursor-wait disabled:opacity-50">Concluir</button>
      </div>
      {podeEncerrarSemCodigo && !clienteRecebeu && (confirmando ? (
        <div role="group" aria-label={`Encerrar o pedido ${id} sem código`} className="mt-3 rounded-lg bg-back p-3">
          <p className="text-sm text-white">A pizza foi mesmo entregue? Isso não pode ser desfeito.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={salvando} onClick={() => encerrar(() => encerrarSemCodigo(id))} className="min-h-11 rounded-lg bg-brand px-4 text-sm font-bold text-DarkNeutral hover:bg-brand/85 cursor-pointer disabled:cursor-wait disabled:opacity-50">Sim, encerrar</button>
            <button type="button" disabled={salvando} onClick={() => setConfirmando(false)} className="min-h-11 rounded-lg px-3 text-xs font-bold text-texto-suave hover:text-white cursor-pointer">Não</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirmando(true)} className="mt-2 min-h-11 text-left text-sm font-bold text-amarelo underline cursor-pointer">Encerrar sem código</button>
      ))}
      <p id={`erro-codigo-${id}`} role="alert" className={erro ? "mt-2 text-sm text-brand" : ""}>{erro}</p>
    </form>
  )
}

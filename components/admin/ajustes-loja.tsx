"use client"

import { type FormEvent, useState, useTransition } from "react"
import { salvarAjustes } from "@/app/(admin)/admin/(telas)/configuracoes/acoes"
import Interruptor from "@/components/admin/interruptor"
import { botaoVermelho, entrada, rotulo } from "@/components/admin/partes"
import { precoParaCampo } from "@/lib/dinheiro"
import { DIAS, FORMAS_PAGAMENTO, type Configuracao, type Horario } from "@/lib/loja"

export default function AjustesLoja({ configuracao, aberta, temStripe }: { configuracao: Configuracao; aberta: boolean; temStripe: boolean }) {
  const [aceitando, setAceitando] = useState(!configuracao.pausada)
  const [usarHorario, setUsarHorario] = useState(configuracao.usarHorario)
  const [horarios, setHorarios] = useState(configuracao.horarios)
  const [taxa, setTaxa] = useState(precoParaCampo(configuracao.taxaEntregaCentavos))
  const [formas, setFormas] = useState(configuracao.formasPagamento)
  const [resultado, setResultado] = useState<{ erro?: string } | null>(null)
  const [salvando, iniciar] = useTransition()

  const mudarDia = (dia: number, mudanca: Partial<Horario>) => setHorarios(horarios.map((horario, indice) => (indice === dia ? { ...horario, ...mudanca } : horario)))

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    setResultado(null)
    iniciar(async () => {
      setResultado(await salvarAjustes({ taxa, formasPagamento: formas, pausada: !aceitando, usarHorario, horarios }).catch(() => ({ erro: "Não deu para falar com o servidor. Tente de novo." })))
    })
  }

  return (
    <form onSubmit={enviar} onChange={() => setResultado(null)} className="min-w-0 rounded-xl bg-cartao p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-primary text-xl font-bold text-white">Loja</h2>
        <span className={`text-xs font-bold ${aberta ? "text-emerald-300" : "text-amarelo"}`}>{aberta ? "Aberta agora" : "Fechada agora"}</span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-sm text-white">Aceitar pedidos<span className="block text-xs text-texto-fraco">Desligue para pausar tudo, por exemplo, em um feriado.</span></p>
        <Interruptor ligado={aceitando} rotulo="Aceitar pedidos" aoMudar={() => { setAceitando(!aceitando); setResultado(null) }} />
      </div>
      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="text-sm text-white">Seguir o horário de funcionamento<span className="block text-xs text-texto-fraco">Desligado, o site aceita pedidos a qualquer hora.</span></p>
        <Interruptor ligado={usarHorario} rotulo="Seguir o horário de funcionamento" aoMudar={() => { setUsarHorario(!usarHorario); setResultado(null) }} />
      </div>
      {usarHorario && (
        <ul className="mt-3 flex flex-col gap-1 rounded-lg bg-back p-3">
          {horarios.map(({ aberto, abre, fecha }, dia) => (
            <li key={DIAS[dia]} className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white">
              <label className="flex min-h-11 w-28 items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={aberto} onChange={() => mudarDia(dia, { aberto: !aberto })} className="size-4.5 accent-brand cursor-pointer" /> {DIAS[dia]}
              </label>
              {aberto ? (
                <span className="flex items-center gap-2">
                  <input type="time" required aria-label={`${DIAS[dia]}: abre`} value={abre} onChange={(evento) => mudarDia(dia, { abre: evento.target.value })} className={`${entrada} w-28 px-2 scheme-dark`} />
                  às
                  <input type="time" required aria-label={`${DIAS[dia]}: fecha`} value={fecha} onChange={(evento) => mudarDia(dia, { fecha: evento.target.value })} className={`${entrada} w-28 px-2 scheme-dark`} />
                </span>
              ) : <span className="text-texto-fraco">Fechado</span>}
            </li>
          ))}
          <li className="pt-1 text-xs text-texto-fraco">Horário de Brasília. Se fechar depois da meia-noite, use, por exemplo, 18:00 às 02:00.</li>
        </ul>
      )}

      <div className="mt-6">
        <label htmlFor="taxa" className={rotulo}>Taxa de entrega (R$)</label>
        <input id="taxa" value={taxa} onChange={(evento) => setTaxa(evento.target.value)} inputMode="decimal" maxLength={8} required autoComplete="off" className={`${entrada} max-w-40`} />
      </div>

      <fieldset className="mt-6">
        <legend className={rotulo}>Formas de pagamento</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          {FORMAS_PAGAMENTO.map(({ forma, nome }) => (
            <label key={forma} className="flex min-h-11 items-center gap-2.5 text-sm text-white cursor-pointer">
              <input type="checkbox" checked={formas.includes(forma)} onChange={() => setFormas(formas.includes(forma) ? formas.filter((item) => item !== forma) : [...formas, forma])} className="size-4.5 accent-brand cursor-pointer" /> {nome}
            </label>
          ))}
        </div>
        {!temStripe && <p className="mt-1 text-xs text-amarelo">PIX e cartão só funcionam com as chaves do Stripe no .env.</p>}
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={salvando} className={botaoVermelho}>{salvando ? "Salvando..." : "Salvar ajustes"}</button>
        {resultado && !salvando && <p role={resultado.erro ? "alert" : "status"} className={`min-w-0 text-sm ${resultado.erro ? "text-brand" : "text-emerald-300"}`}>{resultado.erro ?? "Ajustes salvos."}</p>}
      </div>
    </form>
  )
}

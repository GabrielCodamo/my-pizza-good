"use client"

import { startTransition, type ReactNode } from "react"
import type { EstadoConta } from "@/app/(site)/minha-conta/acoes"

type Props = {
  estado: EstadoConta
  acao: (form: FormData) => void
  enviando: boolean
  aoEnviar: () => void
  botao: string
  children: ReactNode
}

export default function Formulario({ estado, acao, enviando, aoEnviar, botao, children }: Props) {
  return (
    <form
      // Usado só se a pessoa enviar antes de a página carregar: sem ele, os dados iriam para o endereço da página
      action={acao}
      onSubmit={(evento) => {
        evento.preventDefault()
        const form = new FormData(evento.currentTarget)
        aoEnviar()
        startTransition(() => acao(form))
      }}
    >
      <div className="mt-5 grid grid-cols-6 gap-x-4 gap-y-5 sm:gap-x-6">{children}</div>
      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" disabled={enviando}
          className="h-12 w-full rounded-xl bg-brand px-8 font-primary font-bold uppercase text-DarkNeutral cursor-pointer transition-colors hover:bg-brand/85 disabled:cursor-wait disabled:opacity-70 sm:w-auto">
          {enviando ? "Salvando..." : botao}
        </button>
        {estado.mensagem && !enviando && (
          <p role={estado.salvo ? "status" : "alert"} className={`text-sm ${estado.salvo ? "text-emerald-300" : "text-brand"}`}>{estado.mensagem}</p>
        )}
      </div>
    </form>
  )
}

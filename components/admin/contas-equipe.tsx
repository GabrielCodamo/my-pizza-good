"use client"

import { type FormEvent, useState, useTransition } from "react"
import { KeyRound, Plus, Trash2 } from "lucide-react"
import { criarContaDaEquipe, removerContaDaEquipe, trocarSenhaDaEquipe } from "@/app/(admin)/admin/(telas)/configuracoes/acoes"
import Janela from "@/components/admin/janela"
import { botaoCinza, botaoVermelho, entrada, rotulo } from "@/components/admin/partes"
import type { ContaDaEquipe } from "@/lib/admin"

type Tarefa = { tipo: "criar" } | { tipo: "senha" | "remover"; conta: ContaDaEquipe }

const icone = "flex size-11 shrink-0 items-center justify-center rounded-lg text-texto-suave transition-colors hover:bg-botao hover:text-white cursor-pointer"

export default function ContasEquipe({ contas }: { contas: ContaDaEquipe[] }) {
  const [tarefa, setTarefa] = useState<Tarefa | null>(null)
  const [aviso, setAviso] = useState("")

  function abrir(nova: Tarefa) {
    setAviso("")
    setTarefa(nova)
  }

  return (
    <section aria-labelledby="equipe" className="min-w-0 rounded-xl bg-cartao p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="equipe" className="font-primary text-xl font-bold text-white">Equipe</h2>
        <button type="button" onClick={() => abrir({ tipo: "criar" })} className={botaoCinza}><Plus aria-hidden className="size-4" /> Nova conta</button>
      </div>
      <p className="mt-2 text-xs text-texto-fraco">Estas contas abrem só o painel de pedidos. Elas não entram aqui nem no site do cliente.</p>
      {aviso && <p role="status" className="mt-3 text-sm text-emerald-300">{aviso}</p>}
      <ul className="mt-4 flex flex-col gap-2">
        {contas.map((conta) => (
          <li key={conta.id} className="flex items-center gap-1 rounded-lg bg-back py-2 pr-2 pl-4">
            <p className="min-w-0 flex-1 text-sm font-bold text-white wrap-anywhere">{conta.nome}<span className="block text-xs font-normal text-texto-suave">{conta.usuario}</span></p>
            <button type="button" aria-label={`Trocar a senha de ${conta.usuario}`} onClick={() => abrir({ tipo: "senha", conta })} className={icone}><KeyRound aria-hidden className="size-4" /></button>
            <button type="button" aria-label={`Remover ${conta.usuario}`} onClick={() => abrir({ tipo: "remover", conta })} className={icone}><Trash2 aria-hidden className="size-4" /></button>
          </li>
        ))}
        {contas.length === 0 && <li className="rounded-lg bg-back px-4 py-6 text-center text-sm text-texto-suave">Nenhuma conta. Crie uma para a equipe cuidar dos pedidos.</li>}
      </ul>
      {tarefa && <Tarefa tarefa={tarefa} aoFechar={(mensagem = "") => { setTarefa(null); setAviso(mensagem) }} />}
    </section>
  )
}

function Tarefa({ tarefa, aoFechar }: { tarefa: Tarefa; aoFechar: (mensagem?: string) => void }) {
  const [erro, setErro] = useState("")
  const [salvando, iniciar] = useTransition()

  const textos = {
    criar: { titulo: "Nova conta da equipe", botao: "Criar conta", pronto: "Conta criada." },
    senha: { titulo: "Trocar senha", botao: "Trocar senha", pronto: "Senha trocada. Quem estava no painel precisa entrar de novo." },
    remover: { titulo: "Remover conta?", botao: "Remover", pronto: "Conta removida." },
  }[tarefa.tipo]

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const form = new FormData(evento.currentTarget)
    const texto = (campo: string) => String(form.get(campo) ?? "")
    setErro("")
    if (tarefa.tipo !== "remover" && texto("senha") !== texto("repetir")) return setErro("As senhas não são iguais.")
    iniciar(async () => {
      const acao = tarefa.tipo === "criar" ? criarContaDaEquipe(texto("nome"), texto("usuario"), texto("senha"))
        : tarefa.tipo === "senha" ? trocarSenhaDaEquipe(tarefa.conta.id, texto("senha"))
        : removerContaDaEquipe(tarefa.conta.id)
      const resultado = await acao.catch(() => ({ erro: "Não deu para falar com o servidor. Tente de novo." }))
      if (resultado.erro) setErro(resultado.erro)
      else aoFechar(textos.pronto)
    })
  }

  return (
    <Janela titulo={textos.titulo} aoFechar={() => aoFechar()} className="max-w-md">
      <form onSubmit={enviar} className="mt-4 flex flex-col gap-4">
        {tarefa.tipo !== "criar" && <p className="text-sm text-texto-suave wrap-anywhere"><strong className="text-white">{tarefa.conta.usuario}</strong>{tarefa.tipo === "remover" && " sai do painel na hora. Isso não pode ser desfeito."}</p>}
        {tarefa.tipo === "criar" && (
          <>
            <div><label htmlFor="nome" className={rotulo}>Nome da pessoa</label><input id="nome" name="nome" required maxLength={60} autoComplete="off" className={entrada} /></div>
            <div><label htmlFor="usuario" className={rotulo}>Usuário para entrar</label><input id="usuario" name="usuario" required maxLength={30} autoComplete="off" autoCapitalize="none" placeholder="maria.cozinha" className={entrada} /></div>
          </>
        )}
        {tarefa.tipo !== "remover" && (
          <>
            <div><label htmlFor="senha" className={rotulo}>Senha (10 ou mais letras e números)</label><input id="senha" name="senha" type="password" required minLength={10} maxLength={150} autoComplete="new-password" className={entrada} /></div>
            <div><label htmlFor="repetir" className={rotulo}>Repita a senha</label><input id="repetir" name="repetir" type="password" required maxLength={150} autoComplete="new-password" className={entrada} /></div>
          </>
        )}
        {erro && <p role="alert" className="text-sm text-brand">{erro}</p>}
        <div className="mt-1 flex flex-wrap gap-3">
          <button type="submit" disabled={salvando} className={botaoVermelho}>{salvando ? "Salvando..." : textos.botao}</button>
          <button type="button" disabled={salvando} onClick={() => aoFechar()} className={botaoCinza}>Cancelar</button>
        </div>
      </form>
    </Janela>
  )
}

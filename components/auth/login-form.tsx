"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { ArrowRight, Check, Lock, Mail } from "lucide-react"
import { entrar } from "@/app/(auth)/acoes"

const caixa = "flex items-center gap-3 h-12 px-4 rounded-md bg-campo text-texto-apagado ring-1 ring-transparent focus-within:ring-brand transition-shadow"
const entrada = "w-full h-full bg-transparent text-sm text-white placeholder:text-texto-inativo outline-none"

const boasVindas = {
  equipe: "Área da equipe: entre para cuidar dos pedidos.",
  admin: "Administração: entre para cuidar da pizzaria.",
}

type Props = {
  /** Veio de uma pizza escolhida */
  pedido?: boolean
  /** Entrada da equipe ou do admin: usuário no lugar do e-mail, sem link de cadastro */
  area?: "equipe" | "admin"
}

export default function LoginForm({ pedido = false, area }: Props) {
  const [estado, acao, enviando] = useActionState(entrar, {})
  const [email, setEmail] = useState("")
  const [lembrar, setLembrar] = useState(false)
  const [avisoSenha, setAvisoSenha] = useState(false)

  return (
    <div className="relative w-full max-w-md rounded-lg bg-cartao-claro p-6 sm:p-8 font-secondary shadow-2xl shadow-black/50">
      <h1 className="text-brand font-primary font-black text-3xl sm:text-4xl">MyPizzaGood</h1>
      <p className="mt-2 text-texto-suave">{area ? boasVindas[area] : pedido ? "Entre para continuar seu pedido." : "Entre e peça sua pizza."}</p>

      <form action={acao} className="mt-9 flex flex-col">
        {pedido && <input type="hidden" name="pedido" value="1" />}
        <label htmlFor="email" className="mb-2 text-sm text-texto-suave">{area ? "Usuário" : "E-mail"}</label>
        <div className={caixa}>
          <Mail aria-hidden className="size-5 shrink-0" />
          <input id="email" name="email" type={area ? "text" : "email"} autoComplete={area ? "username" : "email"} autoCapitalize="none" required maxLength={150} placeholder={area ? "Seu usuário" : "seu@email.com"}
            value={email} onChange={(e) => setEmail(e.target.value)} className={entrada} />
        </div>

        <label htmlFor="senha" className="mt-6 mb-2 text-sm text-texto-suave">Senha</label>
        <div className={caixa}>
          <Lock aria-hidden className="size-5 shrink-0" />
          <input id="senha" name="senha" type="password" autoComplete="current-password" required maxLength={150} placeholder="••••••••" className={entrada} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
          <label className="flex items-center gap-2 text-texto-suave cursor-pointer">
            <span className="relative flex size-4">
              <input type="checkbox" name="lembrar" checked={lembrar} onChange={(e) => setLembrar(e.target.checked)}
                className="peer size-4 appearance-none rounded-sm bg-back checked:bg-brand cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand" />
              <Check aria-hidden strokeWidth={4} className="absolute inset-0 m-auto size-3 text-DarkNeutral opacity-0 peer-checked:opacity-100 pointer-events-none" />
            </span>
            Lembrar de mim
          </label>
          <button type="button" onClick={() => setAvisoSenha(true)} className="text-amarelo hover:underline cursor-pointer">
            Esqueceu a senha?
          </button>
        </div>

        {avisoSenha && <p role="status" className="mt-4 text-sm text-texto-suave">{area === "equipe" ? "Peça ao admin para criar uma senha nova." : area === "admin" ? "No computador do projeto, rode npm run admin:senha." : "A recuperação de senha ainda não está disponível."}</p>}
        {estado.mensagem && !enviando && <p role="alert" className="mt-4 text-sm text-brand">{estado.mensagem}</p>}

        <button type="submit" disabled={enviando}
          className="mt-8 flex h-13 items-center justify-center gap-2 rounded-md bg-brand hover:bg-brand/85 font-primary font-bold text-DarkNeutral cursor-pointer disabled:cursor-wait disabled:opacity-70 transition-colors">
          {enviando ? "Entrando..." : <>Entrar <ArrowRight aria-hidden className="size-4" /></>}
        </button>
      </form>

      {!area && <p className="mt-8 border-t border-white/5 pt-6 text-center text-sm text-texto-suave">
        Novo por aqui?{" "}
        <Link href={pedido ? "/cadastro?pedido=1" : "/cadastro"} className="text-brand underline underline-offset-4 decoration-brand/40 hover:decoration-brand">Crie sua conta</Link>
      </p>}
    </div>
  )
}

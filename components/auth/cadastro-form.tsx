"use client"

import Link from "next/link"
import { startTransition, useActionState, useRef, type ReactNode } from "react"
import { cadastrar } from "@/app/(auth)/acoes"
import AvatarInput from "@/components/auth/avatar-input"
import { CamposEndereco, useCampos } from "@/components/auth/usar-campos"

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="mt-8 min-w-0">
      <legend className="w-full border-b border-white/5 pb-3 font-primary font-bold text-lg text-white">{titulo}</legend>
      <div className="mt-5 grid grid-cols-6 gap-x-4 sm:gap-x-6 gap-y-5">{children}</div>
    </fieldset>
  )
}

export default function CadastroForm({ pedido }: { pedido: boolean }) {
  const [estado, acao, enviando] = useActionState(cadastrar, {})
  const { campo, aoEnviar } = useCampos({}, estado.erros)
  const avatar = useRef<Blob | null>(null)

  const metade = "col-span-6 sm:col-span-3"

  return (
    <div className="relative w-full max-w-2xl rounded-xl bg-painel p-5 sm:p-12 font-secondary shadow-2xl shadow-black/50">
      <h1 className="text-center font-primary font-black text-3xl sm:text-[40px] sm:leading-tight text-white">
        Junte-se à <span className="text-brand">MyPizzaGood</span>
      </h1>
      <p className="mt-2 text-center text-sm text-texto-suave">{pedido ? "Crie sua conta para continuar seu pedido." : "Crie sua conta e peça sua pizza."}</p>

      <form
        // Usado só se a pessoa enviar antes de a página carregar: sem ele, o navegador
        // colocaria senha e CPF no endereço da página
        action={acao}
        onSubmit={(evento) => {
          evento.preventDefault()
          const form = new FormData(evento.currentTarget)
          if (avatar.current) form.set("avatar", avatar.current, "avatar.jpg")
          aoEnviar()
          startTransition(() => acao(form))
        }}
      >
        {pedido && <input type="hidden" name="pedido" value="1" />}
        <AvatarInput aoEscolher={(foto) => { avatar.current = foto }} />

        <Secao titulo="Informações pessoais">
          {campo("nome", "Nome completo", metade, { placeholder: "João da Silva", autoComplete: "name" })}
          {campo("email", "E-mail", metade, { type: "email", placeholder: "joao@exemplo.com", autoComplete: "email" })}
          {campo("cpf", "CPF", metade, { placeholder: "000.000.000-00", inputMode: "numeric", autoComplete: "off" })}
          {campo("telefone", "Telefone", metade, { type: "tel", placeholder: "(00) 00000-0000", autoComplete: "tel-national" })}
        </Secao>

        <Secao titulo="Segurança">
          {campo("senha", "Senha", metade, { type: "password", placeholder: "••••••••", minLength: 8, autoComplete: "new-password" })}
          {campo("confirmarSenha", "Confirmar senha", metade, { type: "password", placeholder: "••••••••", autoComplete: "new-password" })}
        </Secao>

        <Secao titulo="Endereço de entrega">
          <CamposEndereco campo={campo} />
        </Secao>

        {estado.mensagem && !enviando && <p role="alert" className="mt-8 text-center text-sm text-brand">{estado.mensagem}</p>}

        <button type="submit" disabled={enviando}
          className="mt-10 h-14 w-full rounded-lg bg-brand hover:bg-brand/85 font-primary font-bold text-white shadow-lg shadow-brand/25 cursor-pointer disabled:cursor-wait disabled:opacity-70 transition-colors">
          {enviando ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-texto-suave">
        Já tem uma conta? <Link href={pedido ? "/login?pedido=1" : "/login"} className="font-bold text-[#FFB3AF] hover:underline">Entre aqui</Link>
      </p>
    </div>
  )
}

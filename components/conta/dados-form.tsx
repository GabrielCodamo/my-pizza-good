"use client"

import { useActionState } from "react"
import { atualizarDados } from "@/app/(site)/minha-conta/acoes"
import { useCampos } from "@/components/auth/usar-campos"
import Formulario from "@/components/conta/formulario"

type Props = { nome: string; email: string; telefone: string; cpfOculto: string }

const metade = "col-span-6 sm:col-span-3"
const rotulo = "mb-2 block text-[13px] font-medium text-[#F0E4E3]"
const entrada = "h-12 w-full rounded-md bg-campo px-4 text-sm outline-none"

export default function DadosForm({ nome, email, telefone, cpfOculto }: Props) {
  const [estado, acao, enviando] = useActionState(atualizarDados, {})
  const { dados, campo, aoEnviar } = useCampos({ nome, email, telefone }, estado.erros)
  const mudouEmail = dados.email.trim().toLowerCase() !== email

  return (
    <Formulario estado={estado} acao={acao} enviando={enviando} aoEnviar={aoEnviar} botao="Atualizar dados">
      {campo("nome", "Nome completo", metade, { autoComplete: "name" })}
      {campo("email", "E-mail", metade, { type: "email", autoComplete: "email" })}
      <div className={`min-w-0 ${metade}`}>
        <label htmlFor="cpf" className={rotulo}>CPF</label>
        <input id="cpf" value={cpfOculto} disabled className={`${entrada} cursor-not-allowed text-texto-apagado`} />
      </div>
      {campo("telefone", "Telefone", metade, { type: "tel", autoComplete: "tel-national" })}
      {mudouEmail && (
        <div className="col-span-6 min-w-0">
          <label htmlFor="senhaAtual" className={rotulo}>Sua senha, para confirmar o novo e-mail</label>
          <input id="senhaAtual" name="senhaAtual" type="password" required maxLength={150} autoComplete="current-password"
            className={`${entrada} text-white ring-1 ring-transparent focus:ring-brand`} />
        </div>
      )}
    </Formulario>
  )
}

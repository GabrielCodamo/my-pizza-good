"use client"

import { useActionState } from "react"
import { atualizarEndereco } from "@/app/(site)/minha-conta/acoes"
import { CamposEndereco, useCampos } from "@/components/auth/usar-campos"
import Formulario from "@/components/conta/formulario"
import type { DadosCadastro } from "@/lib/cadastro"

export default function EnderecoForm({ endereco }: { endereco: Partial<DadosCadastro> }) {
  const [estado, acao, enviando] = useActionState(atualizarEndereco, {})
  const { campo, aoEnviar } = useCampos(endereco, estado.erros)

  return (
    <Formulario estado={estado} acao={acao} enviando={enviando} aoEnviar={aoEnviar} botao="Salvar endereço">
      <CamposEndereco campo={campo} />
    </Formulario>
  )
}

"use server"

import { refresh } from "next/cache"
import { camposEndereco, soNumeros, validarCampos, type Campo, type ErrosCadastro } from "@/lib/cadastro"
import { Prisma } from "@/lib/generated/prisma/client"
import { podeEntrar, zerarTentativas } from "@/lib/limite"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { conferirSenha } from "@/lib/senha"
import { buscarUsuarioLogado } from "@/lib/sessao"

export type EstadoConta = { mensagem?: string; salvo?: boolean; erros?: ErrosCadastro }

const SEM_LOGIN = { mensagem: "Sua sessão terminou. Entre de novo para salvar." }
const CONFIRA = "Confira os campos destacados."
const FALHOU = { mensagem: "Não deu para salvar agora. Tente de novo em instantes." }

function ler<C extends Campo>(form: FormData, campos: readonly C[]) {
  return Object.fromEntries(
    campos.map((campo) => {
      const valor = form.get(campo)
      return [campo, typeof valor === "string" ? valor.trim() : ""]
    }),
  ) as Record<C, string>
}

export async function atualizarDados(_anterior: EstadoConta, form: FormData): Promise<EstadoConta> {
  const logado = await buscarUsuarioLogado()
  if (!logado) return SEM_LOGIN

  const usados = ["nome", "email", "telefone"] as const
  const dados = ler(form, usados)
  const erros = validarCampos(dados, usados)
  if (Object.keys(erros).length > 0) return { erros, mensagem: CONFIRA }

  const email = dados.email.toLowerCase()
  try {
    const { usuario } = getPrisma()
    const atual = await usuario.findUniqueOrThrow({ where: { id: logado.id }, select: { email: true, senhaHash: true } })

    // O e-mail é usado para entrar: sem a senha, quem achasse a conta aberta poderia tomá-la
    if (email !== atual.email) {
      const senha = form.get("senhaAtual")
      if (typeof senha !== "string" || !senha) return { mensagem: "Digite sua senha para trocar o e-mail." }
      if (!(await podeEntrar(atual.email))) return { mensagem: "Muitas tentativas. Espere alguns minutos e tente de novo." }
      if (senha.length > 150 || !(await conferirSenha(senha, atual.senhaHash))) return { mensagem: "Senha incorreta." }
      await zerarTentativas(atual.email)
    }

    await usuario.update({
      where: { id: logado.id },
      data: { nome: dados.nome, email, telefone: soNumeros(dados.telefone) },
    })
  } catch (erro) {
    if (erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === "P2002") {
      return { mensagem: "Não dá para usar este e-mail. Escolha outro." }
    }
    registrarFalha("salvamento dos dados", erro)
    return FALHOU
  }
  refresh()
  return { salvo: true, mensagem: "Dados atualizados!" }
}

export async function atualizarEndereco(_anterior: EstadoConta, form: FormData): Promise<EstadoConta> {
  const logado = await buscarUsuarioLogado()
  if (!logado) return SEM_LOGIN

  const dados = ler(form, camposEndereco)
  const erros = validarCampos(dados, camposEndereco)
  if (Object.keys(erros).length > 0) return { erros, mensagem: CONFIRA }

  const data = { ...dados, cep: soNumeros(dados.cep), complemento: dados.complemento || null }
  try {
    const { endereco } = getPrisma()
    // Procura pelo dono: o endereço de outra pessoa nunca é alterado
    const atual = await endereco.findFirst({ where: { usuarioId: logado.id }, orderBy: { id: "asc" }, select: { id: true } })
    if (atual) await endereco.update({ where: { id: atual.id }, data })
    else await endereco.create({ data: { ...data, usuarioId: logado.id } })
  } catch (erro) {
    registrarFalha("salvamento do endereço", erro)
    return FALHOU
  }
  refresh()
  return { salvo: true, mensagem: "Endereço atualizado!" }
}

// O cliente avisa que a pizza chegou, ou desfaz o aviso. Não encerra o pedido: isso é com a equipe
export async function avisarRecebimento(pedidoId: number, recebeu: boolean): Promise<{ erro?: string }> {
  const logado = await buscarUsuarioLogado()
  if (!logado) return { erro: "Sua sessão terminou. Entre de novo para avisar." }
  if (!Number.isInteger(pedidoId) || typeof recebeu !== "boolean") return { erro: "Pedido não encontrado." }

  try {
    const { count } = await getPrisma().pedido.updateMany({
      where: { id: pedidoId, usuarioId: logado.id, status: "SAIU_PARA_ENTREGA" },
      data: { avisoRecebidoEm: recebeu ? new Date() : null },
    })
    refresh()
    return count === 0 ? { erro: "Este pedido não está mais em entrega." } : {}
  } catch (erro) {
    registrarFalha("recebimento do pedido", erro)
    return { erro: "Não deu para salvar agora. Tente de novo em instantes." }
  }
}

"use server"

import { revalidatePath } from "next/cache"
import { problemaNaSenha, USUARIO_VALIDO } from "@/lib/conta-interna"
import { lerPreco } from "@/lib/dinheiro"
import { Prisma } from "@/lib/generated/prisma/client"
import { FORMAS_PAGAMENTO, horariosValidos, MAX_TAXA_CENTAVOS, type Configuracao } from "@/lib/loja"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { gerarHash } from "@/lib/senha"
import { usuarioDaArea } from "@/lib/sessao"

type Resultado = { erro?: string }

const SEM_ACESSO = { erro: "Sua sessão terminou. Entre de novo no admin." }
const FALHOU = { erro: "Não deu para salvar agora. Tente de novo." }
const PAGINA = "/admin/configuracoes"

export type AjustesDaLoja = Omit<Configuracao, "taxaEntregaCentavos"> & { taxa: string }

export async function salvarAjustes(ajustes: AjustesDaLoja): Promise<Resultado> {
  if (!(await usuarioDaArea("admin"))) return SEM_ACESSO
  const { taxa, formasPagamento, pausada, usarHorario, horarios } = ajustes ?? {}

  const taxaEntregaCentavos = typeof taxa === "string" ? lerPreco(taxa) : null
  if (taxaEntregaCentavos === null || taxaEntregaCentavos > MAX_TAXA_CENTAVOS) return { erro: "Confira a taxa de entrega. Exemplo: 10,00 (o máximo é 100,00)." }
  const formas = FORMAS_PAGAMENTO.map(({ forma }) => forma).filter((forma) => Array.isArray(formasPagamento) && formasPagamento.includes(forma))
  if (formas.length === 0) return { erro: "Deixe pelo menos uma forma de pagamento." }
  if (!horariosValidos(horarios)) return { erro: "Confira os horários: a hora de abrir e a de fechar precisam ser diferentes." }
  if (typeof pausada !== "boolean" || typeof usarHorario !== "boolean") return FALHOU

  const dados = {
    taxaEntregaCentavos, formasPagamento: formas, pausada, usarHorario,
    horarios: horarios.map(({ aberto, abre, fecha }) => ({ aberto, abre, fecha })),
  }
  try {
    await getPrisma().configuracao.upsert({ where: { id: 1 }, create: { id: 1, ...dados }, update: dados })
  } catch (erro) {
    registrarFalha("ajustes", erro)
    return FALHOU
  }
  revalidatePath(PAGINA)
  return {}
}

export async function criarContaDaEquipe(nome: string, usuarioDigitado: string, senha: string): Promise<Resultado> {
  if (!(await usuarioDaArea("admin"))) return SEM_ACESSO
  if (typeof nome !== "string" || typeof usuarioDigitado !== "string" || typeof senha !== "string") return FALHOU
  const nomeLimpo = nome.trim()
  const usuario = usuarioDigitado.trim().toLowerCase()
  if (nomeLimpo.length < 2 || nomeLimpo.length > 60) return { erro: "Digite o nome da pessoa." }
  if (!USUARIO_VALIDO.test(usuario)) return { erro: "Usuário: de 4 a 30 letras sem acento ou números, sem espaço." }
  const problema = problemaNaSenha(senha, usuario)
  if (problema) return { erro: problema }

  try {
    // A conta não é de cliente: no lugar do CPF fica o usuário
    await getPrisma().usuario.create({ data: { nome: nomeLimpo, email: usuario, cpf: usuario, telefone: "", senhaHash: await gerarHash(senha), acesso: "EQUIPE" } })
  } catch (erro) {
    if (erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === "P2002") return { erro: "Este usuário já existe. Escolha outro." }
    registrarFalha("contas da equipe", erro)
    return FALHOU
  }
  revalidatePath(PAGINA)
  return {}
}

const NAO_EXISTE = { erro: "Esta conta não existe mais. Recarregue a página." }

export async function trocarSenhaDaEquipe(id: string, senha: string): Promise<Resultado> {
  if (!(await usuarioDaArea("admin"))) return SEM_ACESSO
  if (typeof id !== "string" || typeof senha !== "string") return FALHOU
  try {
    const prisma = getPrisma()
    // Só contas da equipe: por aqui não dá para mudar a senha de cliente nem de admin
    const conta = await prisma.usuario.findFirst({ where: { id, acesso: "EQUIPE" }, select: { email: true } })
    if (!conta) return NAO_EXISTE
    const problema = problemaNaSenha(senha, conta.email)
    if (problema) return { erro: problema }
    // Quem estava com a senha antiga precisa entrar de novo
    await prisma.$transaction([
      prisma.usuario.update({ where: { id }, data: { senhaHash: await gerarHash(senha) } }),
      prisma.sessao.deleteMany({ where: { usuarioId: id } }),
    ])
    return {}
  } catch (erro) {
    registrarFalha("contas da equipe", erro)
    return FALHOU
  }
}

export async function removerContaDaEquipe(id: string): Promise<Resultado> {
  if (!(await usuarioDaArea("admin"))) return SEM_ACESSO
  if (typeof id !== "string") return FALHOU
  try {
    // Apagar uma conta apaga os pedidos dela: quem já comprou como cliente não pode ser removido por aqui
    const { count } = await getPrisma().usuario.deleteMany({ where: { id, acesso: "EQUIPE", pedidos: { none: {} } } })
    revalidatePath(PAGINA)
    return count === 0 ? { erro: "Não deu para remover: a conta já saiu ou tem pedidos feitos." } : {}
  } catch (erro) {
    registrarFalha("contas da equipe", erro)
    return FALHOU
  }
}

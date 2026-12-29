"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { areaAtual, dadosDaArea } from "@/lib/area"
import { campos, soNumeros, validarCadastro, type DadosCadastro, type ErrosCadastro } from "@/lib/cadastro"
import { jpegValido } from "@/lib/avatar"
import { Prisma } from "@/lib/generated/prisma/client"
import { podeCadastrar, podeEntrar, zerarTentativas } from "@/lib/limite"
import { getPrisma } from "@/lib/prisma"
import { registrarFalha } from "@/lib/registrar-falha"
import { conferirSenha, gerarHash } from "@/lib/senha"
import { buscarUsuarioLogado, criarSessao, encerrarSessao } from "@/lib/sessao"

export type EstadoLogin = { mensagem?: string }
export type EstadoCadastro = { mensagem?: string; erros?: ErrosCadastro }

const texto = (dados: FormData, campo: string) => {
  const valor = dados.get(campo)
  return typeof valor === "string" ? valor : ""
}

const destino = (form: FormData) => (form.get("pedido") === "1" ? "/carrinho" : "/")

const FOTO_INVALIDA = "Não deu para usar essa foto. Escolha outra."

const MUITAS_TENTATIVAS = "Muitas tentativas. Espere alguns minutos e tente de novo."

const ENTRE_POR = {
  CLIENTE: "Esta conta é de cliente. Entre pelo site da pizzaria.",
  EQUIPE: "Esta conta é da equipe. Entre pela área da equipe.",
  ADMIN: "Esta conta é do admin. Entre pela área administrativa.",
}

// undefined: nenhuma foto enviada; null: foto inválida
async function lerFoto(form: FormData) {
  const foto = form.get("avatar")
  if (!(foto instanceof File) || foto.size === 0) return undefined
  const bytes = new Uint8Array(await foto.arrayBuffer())
  return jpegValido(bytes) ? bytes : null
}

// Confere e-mail e senha e abre a sessão. Devolve o que mostrar na tela se não der certo
async function autenticar(form: FormData): Promise<EstadoLogin | null> {
  const email = texto(form, "email").trim().toLowerCase()
  const senha = texto(form, "senha")
  if (!email || !senha) return { mensagem: areaAtual === "cliente" ? "Preencha e-mail e senha." : "Preencha usuário e senha." }
  const incorretos = { mensagem: areaAtual === "cliente" ? "E-mail ou senha incorretos." : "Usuário ou senha incorretos." }
  if (email.length > 150 || senha.length > 150) return incorretos

  try {
    if (!(await podeEntrar(email))) return { mensagem: MUITAS_TENTATIVAS }

    const usuario = await getPrisma().usuario.findUnique({
      where: { email },
      select: { id: true, senhaHash: true, acesso: true },
    })
    const senhaCorreta = await conferirSenha(senha, usuario?.senhaHash)
    if (!usuario || !senhaCorreta) return incorretos

    await zerarTentativas(email)
    // Cada servidor só aceita o seu tipo de conta
    if (usuario.acesso !== dadosDaArea.acesso) return { mensagem: ENTRE_POR[usuario.acesso] }
    await criarSessao(usuario.id, form.get("lembrar") === "on")
  } catch (erro) {
    registrarFalha("login", erro)
    return { mensagem: "Não deu para entrar agora. Tente de novo em instantes." }
  }
  return null
}

export async function entrar(_anterior: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  return (await autenticar(form)) ?? redirect(areaAtual === "cliente" ? destino(form) : dadosDaArea.inicio)
}

export async function cadastrar(_anterior: EstadoCadastro, form: FormData): Promise<EstadoCadastro> {
  const dados = Object.fromEntries(
    campos.map((campo) => {
      const valor = texto(form, campo)
      return [campo, campo === "senha" || campo === "confirmarSenha" ? valor : valor.trim()]
    }),
  ) as DadosCadastro

  const erros = validarCadastro(dados)
  if (Object.keys(erros).length > 0) return { erros, mensagem: "Confira os campos destacados." }

  const avatar = await lerFoto(form)
  if (avatar === null) return { mensagem: FOTO_INVALIDA }

  const { nome, telefone, cep, rua, numero, complemento, bairro, cidade, estado } = dados
  let usuarioId: string
  try {
    if (!(await podeCadastrar())) return { mensagem: MUITAS_TENTATIVAS }

    const usuario = await getPrisma().usuario.create({
      data: {
        nome,
        email: dados.email.toLowerCase(),
        cpf: soNumeros(dados.cpf),
        telefone: soNumeros(telefone),
        senhaHash: await gerarHash(dados.senha),
        avatar: avatar && { create: { imagem: avatar } },
        enderecos: {
          create: { cep: soNumeros(cep), rua, numero, complemento: complemento || null, bairro, cidade, estado },
        },
      },
      select: { id: true },
    })
    usuarioId = usuario.id
  } catch (erro) {
    if (erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === "P2002") {
      return { mensagem: "Já existe uma conta com este e-mail ou CPF." }
    }
    registrarFalha("cadastro", erro)
    return { mensagem: "Não deu para criar a conta agora. Tente de novo em instantes." }
  }

  await criarSessao(usuarioId, false)
  redirect(destino(form))
}

// Põe ou troca a foto de quem está logado. Devolve a mensagem de erro, se houver
export async function trocarFoto(form: FormData): Promise<string | undefined> {
  const usuario = await buscarUsuarioLogado()
  if (!usuario) return "Entre na sua conta para trocar a foto."
  const imagem = await lerFoto(form)
  if (!imagem) return FOTO_INVALIDA

  await getPrisma().avatar.upsert({
    where: { usuarioId: usuario.id },
    create: { usuarioId: usuario.id, imagem },
    update: { imagem },
  })
  refresh()
}

export async function sair() {
  await encerrarSessao()
  redirect(areaAtual === "cliente" ? "/" : dadosDaArea.entrar)
}

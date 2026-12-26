"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { campos, soNumeros, validarCadastro, type DadosCadastro, type ErrosCadastro } from "@/lib/cadastro"
import { jpegValido } from "@/lib/avatar"
import { Prisma } from "@/lib/generated/prisma/client"
import { getPrisma } from "@/lib/prisma"
import { conferirSenha, gerarHash } from "@/lib/senha"
import { buscarUsuarioLogado, criarSessao, encerrarSessao } from "@/lib/sessao"

export type EstadoLogin = { mensagem?: string }
export type EstadoCadastro = { mensagem?: string; erros?: ErrosCadastro }

const texto = (dados: FormData, campo: string) => {
  const valor = dados.get(campo)
  return typeof valor === "string" ? valor : ""
}

const FOTO_INVALIDA = "Não deu para usar essa foto. Escolha outra."

// undefined: nenhuma foto enviada; null: foto inválida
async function lerFoto(form: FormData) {
  const foto = form.get("avatar")
  if (!(foto instanceof File) || foto.size === 0) return undefined
  const bytes = new Uint8Array(await foto.arrayBuffer())
  return jpegValido(bytes) ? bytes : null
}

export async function entrar(_anterior: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const email = texto(form, "email").trim().toLowerCase()
  const senha = texto(form, "senha")
  if (!email || !senha) return { mensagem: "Preencha e-mail e senha." }
  if (email.length > 150 || senha.length > 150) return { mensagem: "E-mail ou senha incorretos." }

  const usuario = await getPrisma().usuario.findUnique({
    where: { email },
    select: { id: true, senhaHash: true },
  })
  const senhaCorreta = await conferirSenha(senha, usuario?.senhaHash)
  if (!usuario || !senhaCorreta) return { mensagem: "E-mail ou senha incorretos." }

  await criarSessao(usuario.id, form.get("lembrar") === "on")
  redirect("/")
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
    // Só a última linha: a mensagem completa do Prisma traz os dados da pessoa
    console.error("Falha no cadastro:", erro instanceof Error ? erro.message.trim().split("\n").at(-1) : "erro desconhecido")
    return { mensagem: "Não deu para criar a conta agora. Tente de novo em instantes." }
  }

  await criarSessao(usuarioId, false)
  redirect("/")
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
  redirect("/")
}

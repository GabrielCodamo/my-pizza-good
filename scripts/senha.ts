// Troca a senha da equipe (npm run equipe:senha) ou do admin (npm run admin:senha).
// Se a conta do admin ainda não existe, ela é criada
// A senha é digitada sem aparecer na tela e não fica no histórico do terminal
import "dotenv/config"
import { createInterface } from "node:readline"
import { Writable } from "node:stream"
import { PrismaPg } from "@prisma/adapter-pg"
import { conexaoSegura } from "../lib/conexao"
import { PrismaClient } from "../lib/generated/prisma/client"
import { problemaNaSenha, USUARIO_VALIDO } from "../lib/conta-interna"
import { gerarHash } from "../lib/senha"

const acesso = process.argv[2] === "admin" ? "ADMIN" : "EQUIPE"
const usuario = (process.argv[3] ?? (acesso === "ADMIN" ? "admin" : "equipe321")).trim().toLowerCase()
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: conexaoSegura(process.env.DATABASE_URL ?? "") }) })

// "terminal" com saída muda: apagar funciona, mas nada do que é digitado aparece
const mudo = new Writable({ write: (_parte, _codificacao, pronto) => pronto() })
const teclado = createInterface({ input: process.stdin, output: mudo, terminal: true })
const linhas = teclado[Symbol.asyncIterator]()

async function perguntar(texto: string) {
  process.stdout.write(texto)
  const { value, done } = await linhas.next()
  process.stdout.write("\n")
  if (done) throw new Error("Cancelado. A senha não mudou.")
  return value
}

async function trocar() {
  const conta = await prisma.usuario.findUnique({ where: { email: usuario }, select: { id: true, acesso: true } })
  if (conta ? conta.acesso !== acesso : acesso === "EQUIPE") throw new Error(`"${usuario}" não é uma conta ${acesso === "ADMIN" ? "do admin" : "da equipe"}.`)
  if (!conta && !USUARIO_VALIDO.test(usuario)) throw new Error("Use de 4 a 30 letras sem acento ou números no nome do usuário.")

  console.log(`Nova senha para "${usuario}". Nada aparece enquanto você digita.`)
  const senha = await perguntar("Senha nova: ")
  const erro = problemaNaSenha(senha, usuario)
  if (erro) throw new Error(`${erro} A senha não mudou.`)
  if ((await perguntar("Repita a senha: ")) !== senha) throw new Error("As senhas não são iguais. A senha não mudou.")

  const senhaHash = await gerarHash(senha)
  if (!conta) {
    // A conta não é de uma pessoa: no lugar do CPF fica o usuário
    await prisma.usuario.create({ data: { nome: "Administração", email: usuario, cpf: usuario, telefone: "", senhaHash, acesso } })
    console.log(`Pronto! Conta "${usuario}" criada. Entre com ela na área administrativa.`)
    return
  }

  // Quem estava com a senha antiga precisa entrar de novo
  await prisma.$transaction([
    prisma.usuario.update({ where: { id: conta.id }, data: { senhaHash } }),
    prisma.sessao.deleteMany({ where: { usuarioId: conta.id } }),
  ])
  console.log("Pronto! Senha trocada. Entre de novo no painel com a senha nova.")
}

trocar()
  .catch((erro) => {
    console.error(erro instanceof Error ? erro.message : "Não deu para trocar a senha.")
    process.exitCode = 1
  })
  .finally(async () => {
    teclado.close()
    await prisma.$disconnect()
  })

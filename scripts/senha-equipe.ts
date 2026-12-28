// Troca a senha de uma conta da equipe: npm run equipe:senha
// A senha é digitada sem aparecer na tela e não fica no histórico do terminal
import "dotenv/config"
import { createInterface } from "node:readline"
import { Writable } from "node:stream"
import { PrismaPg } from "@prisma/adapter-pg"
import { conexaoSegura } from "../lib/conexao"
import { PrismaClient } from "../lib/generated/prisma/client"
import { gerarHash } from "../lib/senha"

const usuario = (process.argv[2] ?? "equipe321").trim().toLowerCase()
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

function problema(senha: string) {
  if (senha.length < 10 || senha.length > 150) return "Use pelo menos 10 caracteres."
  if (!/\p{L}/u.test(senha) || !/\d/.test(senha)) return "Misture letras e números."
  if (senha.toLowerCase().includes(usuario)) return "A senha não pode ter o nome do usuário."
}

async function trocar() {
  const conta = await prisma.usuario.findUnique({ where: { email: usuario }, select: { id: true, admin: true } })
  if (!conta?.admin) throw new Error(`"${usuario}" não é uma conta da equipe.`)

  console.log(`Nova senha para "${usuario}". Nada aparece enquanto você digita.`)
  const senha = await perguntar("Senha nova: ")
  const erro = problema(senha)
  if (erro) throw new Error(`${erro} A senha não mudou.`)
  if ((await perguntar("Repita a senha: ")) !== senha) throw new Error("As senhas não são iguais. A senha não mudou.")

  // Quem estava com a senha antiga precisa entrar de novo
  await prisma.$transaction([
    prisma.usuario.update({ where: { id: conta.id }, data: { senhaHash: await gerarHash(senha) } }),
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

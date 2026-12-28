import { createHash } from "node:crypto"
import { headers } from "next/headers"
import { getPrisma } from "@/lib/prisma"

const MINUTO = 60 * 1000

// No banco fica só o hash: a tabela não guarda e-mail nem IP de ninguém
const hash = (chave: string) => createHash("sha256").update(chave).digest("hex")

async function ip() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "desconhecido"
}

// Conta mais uma tentativa e diz se ainda está dentro do limite.
// O prazo começa na primeira tentativa e não aumenta com as seguintes
async function tentar(chave: string, limite: number, minutos: number) {
  const { tentativa } = getPrisma()
  await tentativa.deleteMany({ where: { expiraEm: { lt: new Date() } } })
  const { total } = await tentativa.upsert({
    where: { chave: hash(chave) },
    create: { chave: hash(chave), total: 1, expiraEm: new Date(Date.now() + minutos * MINUTO) },
    update: { total: { increment: 1 } },
    select: { total: true },
  })
  return total <= limite
}

// Por conta, contra quem tenta adivinhar uma senha; por IP, contra quem testa várias contas
export async function podeEntrar(email: string) {
  const [conta, origem] = await Promise.all([
    tentar(`login:conta:${email}`, 10, 15),
    tentar(`login:ip:${await ip()}`, 50, 15),
  ])
  return conta && origem
}

// Quem acertou a senha volta a ter todas as tentativas
export async function zerarTentativas(email: string) {
  await getPrisma().tentativa.deleteMany({ where: { chave: hash(`login:conta:${email}`) } })
}

// Contra quem usa a página para testar cartões roubados
export async function podePedir(usuarioId: string) {
  return tentar(`pedido:conta:${usuarioId}`, 20, 60)
}

// São só 10 mil códigos: sem limite, daria para testar todos
export async function podeConferirCodigo(pedidoId: number) {
  return tentar(`entrega:pedido:${pedidoId}`, 10, 15)
}

// O cadastro avisa quando o CPF ou e-mail já existe; o limite impede testar uma lista deles
export async function podeCadastrar() {
  return tentar(`cadastro:ip:${await ip()}`, 10, 60)
}

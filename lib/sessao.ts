import { createHash, randomBytes } from "node:crypto"
import { cache } from "react"
import { cookies } from "next/headers"
import { servidorDaEquipe } from "@/lib/area"
import { getPrisma } from "@/lib/prisma"

// No mesmo computador, localhost:3000 e localhost:3001 dividem os cookies:
// com nomes diferentes, dá para usar as duas contas ao mesmo tempo
const COOKIE = servidorDaEquipe ? "sessao_equipe" : "sessao"
const DIA = 24 * 60 * 60 * 1000

export type UsuarioLogado = { id: string; nome: string; avatarUrl: string | null; admin: boolean }

const hashDoToken = (token: string) => createHash("sha256").update(token).digest("hex")

export async function criarSessao(usuarioId: string, lembrar: boolean) {
  const token = randomBytes(32).toString("base64url")
  const expiraEm = new Date(Date.now() + (lembrar ? 30 * DIA : DIA))
  const prisma = getPrisma()

  await prisma.sessao.deleteMany({ where: { usuarioId, expiraEm: { lt: new Date() } } })
  await prisma.sessao.create({ data: { tokenHash: hashDoToken(token), usuarioId, expiraEm } })

  const cookieStore = await cookies()
  cookieStore.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // Sem "lembrar de mim", o cookie some ao fechar o navegador
    ...(lembrar && { expires: expiraEm }),
  })
}

export async function encerrarSessao() {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE)?.value
  if (token) await getPrisma().sessao.deleteMany({ where: { tokenHash: hashDoToken(token) } })
  cookieStore.delete(COOKIE)
}

// Devolve só o que a tela precisa; null quando não há ninguém logado
export const buscarUsuarioLogado = cache(async (): Promise<UsuarioLogado | null> => {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) return null

  const sessao = await getPrisma().sessao.findUnique({
    where: { tokenHash: hashDoToken(token), expiraEm: { gt: new Date() } },
    select: { usuario: { select: { id: true, nome: true, admin: true, avatar: { select: { atualizadoEm: true } } } } },
  })
  if (!sessao) return null

  const { id, nome, admin, avatar } = sessao.usuario
  // Conta de cliente não vale na área da equipe, nem conta da equipe no site do cliente
  if (admin !== servidorDaEquipe) return null
  // A data na URL faz o navegador buscar de novo quando a foto ou a conta mudar
  return { id, nome, admin, avatarUrl: avatar && `/avatar?v=${avatar.atualizadoEm.getTime()}` }
})

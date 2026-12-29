import { createHash, randomBytes } from "node:crypto"
import { cache } from "react"
import { cookies } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { areaAtual, dadosDaArea, type Area } from "@/lib/area"
import { getPrisma } from "@/lib/prisma"

// No mesmo computador, as portas 3000, 3001 e 3002 dividem os cookies:
// com nomes diferentes, dá para usar todas as contas ao mesmo tempo
const COOKIE = dadosDaArea.cookie
const DIA = 24 * 60 * 60 * 1000

export type UsuarioLogado = { id: string; nome: string; avatarUrl: string | null }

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
    select: { usuario: { select: { id: true, nome: true, acesso: true, avatar: { select: { atualizadoEm: true } } } } },
  })
  if (!sessao) return null

  const { id, nome, acesso, avatar } = sessao.usuario
  // Cada servidor só aceita o seu tipo de conta
  if (acesso !== dadosDaArea.acesso) return null
  // A data na URL faz o navegador buscar de novo quando a foto ou a conta mudar
  return { id, nome, avatarUrl: avatar && `/avatar?v=${avatar.atualizadoEm.getTime()}` }
})

// Para as ações: só devolve a pessoa se este for o servidor da área pedida
export const usuarioDaArea = async (area: Area) => (areaAtual === area ? buscarUsuarioLogado() : null)

// Para as páginas. Conferir no layout não basta: ao navegar, o Next pode montar só a página
export async function exigirAcesso(area: Exclude<Area, "cliente">) {
  if (areaAtual !== area) notFound()
  return (await buscarUsuarioLogado()) ?? redirect(dadosDaArea.entrar)
}

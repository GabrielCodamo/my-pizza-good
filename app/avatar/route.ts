import { getPrisma } from "@/lib/prisma"
import { buscarUsuarioLogado } from "@/lib/sessao"

// Entrega só a foto de quem está logado
export async function GET() {
  const usuario = await buscarUsuarioLogado()
  const avatar = usuario && (await getPrisma().avatar.findUnique({ where: { usuarioId: usuario.id } }))
  if (!avatar) return new Response(null, { status: 404 })

  return new Response(avatar.imagem, {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=86400",
      // Outra pessoa no mesmo navegador não recebe a foto guardada da anterior
      Vary: "Cookie",
    },
  })
}

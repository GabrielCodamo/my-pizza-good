import { getPrisma } from "@/lib/prisma"

// Fotos de pizza enviadas pelo admin. São públicas, como o cardápio
export async function GET(_pedido: Request, { params }: { params: Promise<{ id: string }> }) {
  const foto = await getPrisma().fotoPizza.findUnique({ where: { id: (await params).id }, select: { imagem: true } })
  if (!foto) return new Response(null, { status: 404 })
  return new Response(foto.imagem, {
    // Trocar a foto cria outro endereço, então esta nunca muda
    headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=31536000, immutable" },
  })
}

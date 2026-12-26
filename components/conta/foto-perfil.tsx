"use client"

import Image from "next/image"
import { Pencil } from "lucide-react"
import { useTrocarFoto } from "@/components/auth/usar-trocar-foto"
import imagemPadrao from "@/public/image/Imagem.png"

export default function FotoPerfil({ avatarUrl }: { avatarUrl: string | null }) {
  const { escolherFoto, elementos } = useTrocarFoto()

  return (
    <div className="shrink-0">
      <button type="button" onClick={escolherFoto} aria-label={avatarUrl ? "Trocar foto" : "Adicionar foto"} className="relative block size-28 cursor-pointer rounded-full">
        {/* A foto é privada: o otimizador do Next não tem o login para buscá-la */}
        <Image src={avatarUrl ?? imagemPadrao} unoptimized={Boolean(avatarUrl)} width={112} height={112} alt="Sua foto de perfil"
          className="size-full rounded-full border-3 border-brand object-cover" />
        <span className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-xl border-3 border-cartao bg-amarelo text-[#3D2E00]">
          <Pencil aria-hidden className="size-3.5" />
        </span>
      </button>
      {elementos}
    </div>
  )
}

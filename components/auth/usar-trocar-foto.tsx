"use client"

import { startTransition, useRef, useState, type ChangeEvent } from "react"
import { trocarFoto } from "@/app/(auth)/acoes"
import { ERRO_FOTO, reduzirFoto, TIPOS_FOTO } from "@/lib/avatar"

// "elementos" precisa estar na tela: tem o seletor de arquivo e o aviso
export function useTrocarFoto() {
  const input = useRef<HTMLInputElement>(null)
  const [aviso, setAviso] = useState("")

  async function enviarFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ""
    if (!arquivo) return
    setAviso("Salvando foto...")
    let foto: Blob
    try {
      foto = await reduzirFoto(arquivo)
    } catch {
      return setAviso(ERRO_FOTO)
    }
    const form = new FormData()
    form.set("avatar", foto, "avatar.jpg")
    startTransition(async () => {
      const erro = await trocarFoto(form).catch(() => "Não deu para salvar a foto. Tente de novo.")
      setAviso(erro ?? "")
    })
  }

  const elementos = (
    <>
      <input ref={input} type="file" accept={TIPOS_FOTO} onChange={enviarFoto} hidden />
      {aviso && (
        <button type="button" role="status" onClick={() => setAviso("")}
          className="fixed top-20 right-4 z-60 max-w-[calc(100vw-2rem)] rounded-xl border border-brand bg-back px-4 py-3 text-left text-sm text-white cursor-pointer">
          {aviso}
        </button>
      )}
    </>
  )
  return { escolherFoto: () => input.current?.click(), elementos }
}

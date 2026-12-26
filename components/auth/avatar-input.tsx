"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { Camera, UserRound } from "lucide-react"
import { ERRO_FOTO, reduzirFoto, TIPOS_FOTO } from "@/lib/avatar"

export default function AvatarInput({ aoEscolher }: { aoEscolher: (foto: Blob | null) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [previa, setPrevia] = useState<string | null>(null)
  const [erro, setErro] = useState("")

  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa) }, [previa])

  async function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = "" // permite escolher o mesmo arquivo de novo
    if (!arquivo) return
    try {
      const foto = await reduzirFoto(arquivo)
      setErro("")
      setPrevia(URL.createObjectURL(foto))
      aoEscolher(foto)
    } catch {
      setErro(ERRO_FOTO)
    }
  }

  function remover() {
    setPrevia(null)
    setErro("")
    aoEscolher(null)
  }

  return (
    <div className="mt-8 flex flex-col items-center">
      <button type="button" onClick={() => input.current?.click()} aria-label={previa ? "Trocar foto de perfil" : "Escolher foto de perfil"}
        className="group relative size-28 rounded-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-painel">
        <span className={`flex size-full items-center justify-center overflow-hidden rounded-full border-2 bg-campo transition-colors ${previa ? "border-brand" : "border-dashed border-white/20 group-hover:border-brand"}`}>
          {previa
            // eslint-disable-next-line @next/next/no-img-element -- prévia local, ainda não enviada
            ? <img src={previa} alt="Prévia da foto de perfil" className="size-full object-cover" />
            : <UserRound aria-hidden className="size-11 text-texto-inativo" />}
        </span>
        <span className="absolute bottom-0 right-0 flex size-9 items-center justify-center rounded-full border-4 border-painel bg-brand text-DarkNeutral">
          <Camera aria-hidden className="size-4" />
        </span>
      </button>
      <input ref={input} type="file" accept={TIPOS_FOTO} onChange={escolher} hidden />
      <p className="mt-3 text-[13px] text-texto-suave">
        Foto de perfil{" "}
        {previa
          ? <button type="button" onClick={remover} className="text-brand hover:underline cursor-pointer">Remover</button>
          : <span className="text-texto-apagado">(opcional)</span>}
      </p>
      {erro && <p role="alert" className="mt-1.5 text-center text-xs text-brand">{erro}</p>}
    </div>
  )
}

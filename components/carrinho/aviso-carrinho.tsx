"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { fecharAviso, useAvisoCarrinho } from "@/components/carrinho/usar-carrinho"

export default function AvisoCarrinho() {
  const aviso = useAvisoCarrinho()
  const pathname = usePathname()

  useEffect(() => {
    if (!aviso) return
    const espera = setTimeout(fecharAviso, 4000)
    return () => clearTimeout(espera)
  }, [aviso])

  return (
    <div role="status" className="fixed inset-x-4 bottom-5 z-50 flex justify-center pointer-events-none">
      {aviso && pathname !== "/carrinho" && (
        <div className="pointer-events-auto flex items-center gap-4 rounded-xl border border-brand/60 bg-[#1F1F1F] px-5 py-3.5 font-secondary text-sm text-white shadow-xl shadow-black/50">
          {aviso.mensagem}
          <Link href="/carrinho" onClick={fecharAviso} className="shrink-0 font-bold text-brand hover:underline">Ver carrinho</Link>
        </div>
      )}
    </div>
  )
}

"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

// Busca a situação de novo de tempos em tempos, só com a página à vista
export default function AtualizarSozinho({ segundos }: { segundos: number }) {
  const router = useRouter()
  useEffect(() => {
    const atualizar = () => { if (document.visibilityState === "visible") router.refresh() }
    const relogio = setInterval(atualizar, segundos * 1000)
    // Quem foi pagar em outra aba ou no aplicativo do banco vê o resultado assim que volta
    document.addEventListener("visibilitychange", atualizar)
    return () => {
      clearInterval(relogio)
      document.removeEventListener("visibilitychange", atualizar)
    }
  }, [router, segundos])
  return null
}

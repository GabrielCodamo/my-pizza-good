"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

type Props = {
  segundos: number
  /** true = continua buscando com a aba escondida (para avisar com som) */
  emSegundoPlano?: boolean
}

// Busca a situação de novo de tempos em tempos
export default function AtualizarSozinho({ segundos, emSegundoPlano = false }: Props) {
  const router = useRouter()
  useEffect(() => {
    const aoVoltar = () => { if (document.visibilityState === "visible") router.refresh() }
    const relogio = setInterval(emSegundoPlano ? () => router.refresh() : aoVoltar, segundos * 1000)
    // Quem foi pagar em outra aba ou no aplicativo do banco vê o resultado assim que volta
    document.addEventListener("visibilitychange", aoVoltar)
    return () => {
      clearInterval(relogio)
      document.removeEventListener("visibilitychange", aoVoltar)
    }
  }, [router, segundos, emSegundoPlano])
  return null
}

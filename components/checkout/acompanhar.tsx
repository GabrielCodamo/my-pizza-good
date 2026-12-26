"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Copy } from "lucide-react"
import { esquecerPagamento, restaurarCarrinho } from "@/components/carrinho/usar-carrinho"
import { botaoPrincipal } from "@/components/checkout/partes"

// Busca a situação de novo de tempos em tempos, só com a página à vista
export function AtualizarSozinho({ segundos }: { segundos: number }) {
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

// Pedido confirmado: a cópia do carrinho não é mais necessária
export function PedidoConfirmado({ pedidoId }: { pedidoId: number }) {
  useEffect(() => esquecerPagamento(pedidoId), [pedidoId])
  return null
}

export function CopiarCodigo({ codigo }: { codigo: string }) {
  const [aviso, setAviso] = useState("")
  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
      setAviso("Código copiado!")
    } catch {
      setAviso("Não deu para copiar. Selecione o código e copie.")
    }
  }
  return (
    <div className="mt-4">
      <div className="flex items-start gap-3 rounded-md bg-cartao p-3">
        <code className="min-w-0 flex-1 text-xs break-all text-[#FFB3AF]">{codigo}</code>
        <button type="button" onClick={copiar} aria-label="Copiar código PIX" className="shrink-0 cursor-pointer rounded-md p-2 text-white hover:text-brand">
          {aviso === "Código copiado!" ? <Check aria-hidden className="size-5" /> : <Copy aria-hidden className="size-5" />}
        </button>
      </div>
      <p role="status" className="mt-2 min-h-4 text-xs text-emerald-300">{aviso}</p>
    </div>
  )
}

export function VoltarAoCheckout({ pedidoId, texto }: { pedidoId: number; texto: string }) {
  const router = useRouter()
  return (
    <button type="button" className={`mt-6 ${botaoPrincipal}`} onClick={() => { restaurarCarrinho(pedidoId); router.push("/checkout") }}>{texto}</button>
  )
}

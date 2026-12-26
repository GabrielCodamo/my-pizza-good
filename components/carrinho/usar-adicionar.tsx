"use client"

import { createContext, useContext, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { adicionar } from "@/components/carrinho/usar-carrinho"
import type { NovoItem } from "@/lib/carrinho"

const Logado = createContext(false)

export function LogadoProvider({ logado, children }: { logado: boolean; children: ReactNode }) {
  return <Logado value={logado}>{children}</Logado>
}

// Só faz pedido quem está logado. Sem login, a pizza fica guardada e a pessoa
// vai para a tela de entrar; depois volta direto para o pedido
export function useAdicionar() {
  const logado = useContext(Logado)
  const router = useRouter()

  return (item: NovoItem, nome: string, { abrirPedido = false } = {}) => {
    adicionar(item, nome)
    if (!logado) router.push("/login?pedido=1")
    else if (abrirPedido) router.push("/carrinho")
  }
}

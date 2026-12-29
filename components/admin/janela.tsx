"use client"

import type { ReactNode } from "react"
import { X } from "lucide-react"
import { Dialog } from "radix-ui"

// Janela por cima da página. Fecha com Esc, no X ou clicando fora
export default function Janela({ titulo, aoFechar, className, children }: { titulo: string; aoFechar: () => void; className: string; children: ReactNode }) {
  return (
    <Dialog.Root open onOpenChange={(aberta) => { if (!aberta) aoFechar() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 grid justify-items-center overflow-y-auto bg-black/70 p-4 sm:p-8">
          <Dialog.Content aria-describedby={undefined} className={`relative my-auto w-full min-w-0 rounded-2xl bg-cartao p-5 font-secondary shadow-2xl outline-none sm:p-8 ${className}`}>
            <Dialog.Title className="pr-12 font-primary text-xl font-black text-white wrap-anywhere sm:text-2xl">{titulo}</Dialog.Title>
            {children}
            <Dialog.Close aria-label="Fechar" className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full text-texto-suave transition-colors hover:bg-botao hover:text-white cursor-pointer sm:top-5 sm:right-5">
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

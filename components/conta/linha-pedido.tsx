import type { ReactNode } from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import FotoPizza from "@/components/pizza/foto-pizza"
import { formatarPreco } from "@/lib/pizza"

type Props = { href: string; titulo: string; detalhe: string; fotos: string[]; totalCentavos: number; status: ReactNode }

// Um pedido resumido em uma linha, no Meu Perfil
export default function LinhaPedido({ href, titulo, detalhe, fotos, totalCentavos, status }: Props) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-3 rounded-2xl bg-campo p-3 transition-colors hover:bg-cartao sm:gap-4 sm:p-4">
        <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-back">
          <FotoPizza fotos={fotos} alt="" sizes="48px" />
        </span>
        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span>
            <span className="block font-bold text-white">{titulo}</span>
            <span className="block text-xs text-texto-fraco">{detalhe}</span>
          </span>
          <span className="sm:text-right">
            <span className="block font-bold text-amarelo">{formatarPreco(totalCentavos)}</span>
            {status}
          </span>
        </span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-cartao-claro text-white group-hover:text-brand">
          <ChevronRight aria-hidden className="size-4" />
        </span>
      </Link>
    </li>
  )
}

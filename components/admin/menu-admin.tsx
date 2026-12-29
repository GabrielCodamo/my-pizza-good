"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, LogOut, Pizza, Plus, ReceiptText, Settings, UsersRound } from "lucide-react"
import { sair } from "@/app/(auth)/acoes"

const secoes = [
  { nome: "Visão geral", curto: "Início", link: "/admin", Icone: LayoutDashboard },
  { nome: "Cardápio", curto: "Cardápio", link: "/admin/cardapio", Icone: Pizza },
  { nome: "Pedidos", curto: "Pedidos", link: "/admin/pedidos", Icone: ReceiptText },
  { nome: "Clientes", curto: "Clientes", link: "/admin/clientes", Icone: UsersRound },
  { nome: "Configurações", curto: "Ajustes", link: "/admin/configuracoes", Icone: Settings },
]

// No computador fica na lateral; em telas menores, no topo
export default function MenuAdmin() {
  const pathname = usePathname()
  const ativa = (link: string) => (link === "/admin" ? pathname === link : pathname.startsWith(link))

  return (
    <header className="bg-barra lg:border-r lg:border-white/5">
      <div className="flex flex-col lg:sticky lg:top-0 lg:h-dvh lg:p-5">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-1 lg:py-3">
          <Link href="/admin">
            <span className="block font-primary text-xl font-black text-brand lg:text-2xl">MyPizzaGood</span>
            <span className="block text-xs text-texto-suave">Administração</span>
          </Link>
          <Sair className="lg:hidden" />
        </div>
        <nav aria-label="Administração" className="lg:mt-6">
          <ul className="grid grid-cols-5 border-t border-white/5 px-1 sm:px-6 lg:grid-cols-1 lg:gap-1 lg:border-0 lg:px-0">
            {secoes.map(({ nome, curto, link, Icone }) => (
              <li key={link} className="min-w-0">
                <Link href={link} aria-current={ativa(link) ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 border-b-2 text-[11px] transition-colors sm:text-xs lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:border-0 lg:px-4 lg:text-sm ${ativa(link) ? "border-brand font-bold text-brand lg:bg-brand lg:text-DarkNeutral" : "border-transparent text-texto-suave hover:text-white lg:hover:bg-cartao"}`}>
                  <Icone aria-hidden className="size-5 shrink-0" />
                  <span className="lg:hidden">{curto}</span>
                  <span className="hidden lg:inline">{nome}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto hidden flex-col gap-2 lg:flex">
          <Link href="/admin/cardapio?nova=1" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand font-primary text-sm font-bold text-DarkNeutral transition-colors hover:bg-brand/85">
            <Plus aria-hidden className="size-4" /> Nova pizza
          </Link>
          <Sair />
        </div>
      </div>
    </header>
  )
}

function Sair({ className = "" }: { className?: string }) {
  return (
    <form action={sair} className={className}>
      <button type="submit" className="flex min-h-11 w-full items-center gap-2 rounded-xl px-4 text-sm font-bold text-texto-suave transition-colors hover:bg-cartao hover:text-white cursor-pointer">
        <LogOut aria-hidden className="size-4" /> Sair
      </button>
    </form>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CreditCard, MapPin, ShoppingBag, UserRound } from "lucide-react"

const secoes = [
  { nome: "Meu Perfil", link: "/minha-conta", Icone: UserRound },
  { nome: "Meus Pedidos", link: "/minha-conta/pedidos", Icone: ShoppingBag },
  { nome: "Endereço", link: "/minha-conta/endereco", Icone: MapPin },
]

const item = "flex h-full items-center gap-3 rounded-xl px-4 py-3 text-sm"

export default function MenuConta() {
  const pathname = usePathname()

  return (
    <nav aria-label="Minha conta" className="lg:sticky lg:top-6">
      <p className="mb-4 px-1 font-primary text-lg font-black uppercase italic text-brand">Conta</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
        {secoes.map(({ nome, link, Icone }) => (
          <li key={link}>
            <Link href={link} aria-current={pathname === link ? "page" : undefined}
              className={`${item} transition-colors ${pathname === link ? "bg-brand font-bold text-DarkNeutral" : "bg-cartao text-white hover:bg-cartao-claro lg:bg-transparent"}`}>
              <Icone aria-hidden className="size-4.5 shrink-0" /> {nome}
            </Link>
          </li>
        ))}
        {/* Vira um link quando a página de checkout existir */}
        <li>
          <span className={`${item} bg-cartao text-texto-apagado lg:bg-transparent`}>
            <CreditCard aria-hidden className="size-4.5 shrink-0" />
            <span>Pagamento <small className="block text-[11px] leading-tight">Em breve</small></span>
          </span>
        </li>
      </ul>
    </nav>
  )
}

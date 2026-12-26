"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import MenuLogado from "@/components/header/menu-logado"
import MenuVisitante from "@/components/header/menu-visitante"
import { navegacao } from "@/components/header/partes"
import { Button } from "@/components/ui/button"
import type { UsuarioLogado } from "@/lib/sessao"

export default function Header({ usuario }: { usuario: UsuarioLogado | null }) {
    const pathname = usePathname()
    // Vem da sessão: muda sozinho ao entrar, cadastrar ou sair
    const logado = usuario !== null

    return (
        <div className="flex min-h-full font-secondary">
            <div className={`bg-barra pr-2 md:pr-1 w-full justify-between flex border border-barra ${logado ? "py-3" : "md:pr-4 py-4"}`}>
                <div className="text-brand pl-6 text-lg font-primary font-bold flex justify-center items-center">
                    MyPizzaGood
                </div>
                <nav aria-label="Principal" className={`justify-center items-center hidden md:flex ${logado ? "" : "pr-24"}`}>
                    {navegacao.map(({ nome, link }) => (
                        <Button key={link} asChild
                            className={`flex cursor-pointer font-secondary [a]:hover:bg-primary ${link === pathname ? "underline underline-offset-8 text-brand" : "text-[#616165]"}`}>
                            <Link href={link} aria-current={link === pathname ? "page" : undefined}>{nome}</Link>
                        </Button>
                    ))}
                </nav>
                {usuario ? <MenuLogado usuario={usuario} /> : <MenuVisitante />}
            </div>
        </div>
    )
}

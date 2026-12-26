import { GiKnifeFork } from "react-icons/gi"
import { IoHomeOutline } from "react-icons/io5"
import { PiPizzaBold } from "react-icons/pi"
import { TiThMenuOutline } from "react-icons/ti"
import { DrawerTrigger } from "@/components/ui/drawer"

// O que se repete nos menus de quem entrou e de quem não entrou

export const navegacao = [
    { nome: "Home", link: "/", Icone: IoHomeOutline },
    { nome: "Menu", link: "/menu", Icone: PiPizzaBold },
    { nome: "Monte Sua Pizza", link: "/monte-sua-pizza", Icone: GiKnifeFork },
]

export function BotaoAbrirMenu() {
    return (
        <DrawerTrigger asChild>
            <button type="button" aria-label="Abrir menu">
                <div className="bg-brand/85 p-1 rounded-xl border-3">
                    <TiThMenuOutline className="text-white" />
                </div>
            </button>
        </DrawerTrigger>
    )
}

export function DireitosReservados() {
    return <span className="text-[9px] text-muted-foreground mt-3">© {new Date().getFullYear()} MYPIZZAGOOD. TODOS OS DIREITOS RESERVADOS.</span>
}

import { ChefHat, LogOut } from "lucide-react"
import { sair } from "@/app/(auth)/acoes"

const botao = "flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-texto-suave transition-colors hover:bg-botao hover:text-white cursor-pointer"

// Topo do painel: a equipe não vê o menu da loja
export default function BarraEquipe({ nome }: { nome: string }) {
  return (
    <header className="border-b border-white/5 bg-barra font-secondary">
      <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-3 px-5 py-3 sm:px-10">
        <p className="flex min-w-0 items-center gap-3">
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-DarkNeutral"><ChefHat className="size-5" /></span>
          <span className="min-w-0">
            <span className="block font-primary font-bold text-brand">MyPizzaGood</span>
            <span className="block truncate text-xs text-texto-suave">Equipe • {nome.split(" ")[0]}</span>
          </span>
        </p>
        <form action={sair} className="shrink-0">
          <button type="submit" className={botao}><LogOut aria-hidden className="size-4" /> Sair</button>
        </form>
      </div>
    </header>
  )
}

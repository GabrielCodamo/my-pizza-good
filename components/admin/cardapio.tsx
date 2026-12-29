"use client"

import { type ReactNode, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import EditorPizza from "@/components/admin/editor-pizza"
import { botaoCinza, botaoVermelho, entrada, Titulo } from "@/components/admin/partes"
import TabelaPizzas from "@/components/admin/tabela-pizzas"
import type { PizzaDoAdmin } from "@/lib/admin"
import { nomeDaCategoria, type Categoria } from "@/lib/pizza"

const POR_PAGINA = 10
// "Pérola" também aparece ao buscar "perola"
const simples = (texto: string) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
const filtros: { nome: string; categoria?: Categoria }[] = [{ nome: "Todas" }, ...(Object.keys(nomeDaCategoria) as Categoria[]).map((categoria) => ({ nome: nomeDaCategoria[categoria], categoria }))]

export default function Cardapio({ pizzas, abrirNova, children }: { pizzas: PizzaDoAdmin[]; abrirNova: boolean; children: ReactNode }) {
  const router = useRouter()
  const [criando, setCriando] = useState(abrirNova)
  const [busca, setBusca] = useState("")
  const [categoria, setCategoria] = useState<Categoria>()
  const [pagina, setPagina] = useState(1)

  const encontradas = pizzas.filter((pizza) => (!categoria || pizza.categoria === categoria) && simples(`${pizza.nome} ${pizza.descricao}`).includes(simples(busca.trim())))
  const ultima = Math.max(1, Math.ceil(encontradas.length / POR_PAGINA))
  const atual = Math.min(pagina, ultima)
  const visiveis = encontradas.slice((atual - 1) * POR_PAGINA, atual * POR_PAGINA)

  function fecharNova() {
    setCriando(false)
    if (abrirNova) router.replace("/admin/cardapio", { scroll: false })
  }

  return (
    <>
      <Titulo titulo="Cardápio" texto="O que você mudar aqui aparece no site na hora.">
        <button type="button" onClick={() => setCriando(true)} className={botaoVermelho}><Plus aria-hidden className="size-4" /> Nova pizza</button>
      </Titulo>
      {children}
      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {filtros.map((filtro) => (
            <button key={filtro.nome} type="button" aria-pressed={categoria === filtro.categoria} onClick={() => { setCategoria(filtro.categoria); setPagina(1) }}
              className={`min-h-11 rounded-full px-4 text-sm font-bold transition-colors cursor-pointer ${categoria === filtro.categoria ? "bg-brand text-DarkNeutral" : "bg-botao text-white hover:bg-[#404040]"}`}>{filtro.nome}</button>
          ))}
        </div>
        <input type="search" value={busca} onChange={(evento) => { setBusca(evento.target.value); setPagina(1) }} aria-label="Buscar pizza" placeholder="Buscar por nome ou ingrediente" className={`${entrada} sm:max-w-xs`} />
      </div>
      <TabelaPizzas pizzas={visiveis} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-texto-suave">
        <p role="status">{encontradas.length === 1 ? "1 pizza" : `${encontradas.length} pizzas`}</p>
        {ultima > 1 && (
          <div className="flex items-center gap-2">
            {atual > 1 && <button type="button" onClick={() => setPagina(atual - 1)} className={botaoCinza}>Anterior</button>}
            <span className="px-1">Página {atual} de {ultima}</span>
            {atual < ultima && <button type="button" onClick={() => setPagina(atual + 1)} className={botaoCinza}>Próxima</button>}
          </div>
        )}
      </div>
      {criando && <EditorPizza aoFechar={fecharNova} />}
    </>
  )
}

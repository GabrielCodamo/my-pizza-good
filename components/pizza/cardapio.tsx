"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import MenuCard from "@/components/pizza/menu-card"
import { tamanhoInicial, type Categoria, type Pizza, type Tamanho } from "@/lib/pizza"

const filtros: { label: string; categoria?: Categoria }[] = [
    { label: "Todas" },
    { label: "Salgadas", categoria: "SALGADA" },
    { label: "Doces", categoria: "DOCE" },
    { label: "Veganas", categoria: "VEGANA" },
]

export default function Cardapio({ pizzas }: { pizzas: Pizza[] }) {
    const [filtro, setFiltro] = useState(filtros[0])
    // Tamanho escolhido em cada pizza, pelo id
    const [tamanhos, setTamanhos] = useState<Record<number, Tamanho>>({})

    const visiveis = pizzas.filter((pizza) => !filtro.categoria || pizza.categoria === filtro.categoria)

    return (
        <>
            <div className="flex flex-wrap text-white mt-12 gap-3 font-secondary">
                {filtros.map((item) => (
                    <Button
                        key={item.label}
                        aria-pressed={item.label === filtro.label}
                        onClick={() => setFiltro(item)}
                        className={`rounded-full py-5 px-6 text-[12px] sm:text-[15px] ${item.label === filtro.label
                            ? "bg-brand shadow-brand shadow-sm"
                            : "bg-[#353534]"}`}>
                        {item.label}
                    </Button>
                ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center gap-x-6 gap-y-16 mt-20 mb-12">
                {visiveis.map((pizza) => (
                    <MenuCard
                        key={pizza.id}
                        pizza={pizza}
                        tamanho={tamanhos[pizza.id] ?? tamanhoInicial(pizza)}
                        onTamanhoChange={(tamanho) => setTamanhos((atual) => ({ ...atual, [pizza.id]: tamanho }))}
                    />
                ))}
                {visiveis.length === 0 && (
                    <p className="col-span-full py-16 text-center text-[#A3A3A3] font-secondary">Nenhuma pizza nesta categoria no momento.</p>
                )}
            </div>
        </>
    )
}

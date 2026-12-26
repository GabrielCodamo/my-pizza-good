"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import FeaturedCard from "@/components/pizza/featured-card"
import { tamanhoInicial, type Categoria, type Pizza, type Tamanho } from "@/lib/pizza"

const categories: { id: Categoria | "TODAS"; label: string }[] = [
  { id: "TODAS", label: "Todas" },
  { id: "SALGADA", label: "Salgada" },
  { id: "DOCE", label: "Doce" },
  { id: "VEGANA", label: "Vegana" },
]

// Escadinha: cada card da linha começa um pouco abaixo do anterior.
// Usa "top" em vez de margem para todos continuarem com a mesma altura.
const degraus3 = ["", "lg:max-xl:top-6", "lg:max-xl:top-12"]
const degraus5 = ["", "xl:top-5", "xl:top-10", "xl:top-15", "xl:top-20"]

export default function Promocoes({ pizzas }: { pizzas: Pizza[] }) {
  const [categoria, setCategoria] = useState<string>("TODAS")
  // Tamanho escolhido em cada pizza, pelo id
  const [tamanhos, setTamanhos] = useState<Record<number, Tamanho>>({})

  const visiveis = pizzas.filter((pizza) => categoria === "TODAS" || pizza.categoria === categoria)

  return (
    <>
      <section className="flex flex-col bg-back  justify-center items-center w-full">
        {/* No celular, uma barra da largura do card com todas as opções à vista; do tablet para cima, botões soltos */}
        <div className="w-full px-5 sm:px-10 mt-6 flex justify-center">
          <div role="group" aria-label="Filtrar promoções" className="grid grid-cols-4 w-full max-w-75 p-1 rounded-full bg-[#1F1F1F] ring-1 ring-white/10 sm:flex sm:w-auto sm:max-w-none sm:p-0 sm:gap-2.5 sm:bg-transparent sm:ring-0">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                aria-pressed={categoria === cat.id}
                onClick={() => setCategoria(cat.id)}
                className={`h-11 sm:h-8 px-0 py-0 sm:py-5 sm:px-6 font-semibold font-secondary text-[13px] sm:text-[15px] rounded-full cursor-pointer ${categoria === cat.id
                  ? "bg-brand shadow-brand shadow-sm text-DarkNeutral"
                  : "bg-transparent text-[#D0D0D0] sm:bg-[#353534] sm:text-white"}`}>
                {cat.label}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex w-full justify-center items-center ">
          <div className="flex flex-wrap justify-center w-full max-w-5xl xl:max-w-375 px-5 sm:px-10 gap-5 lg:gap-y-17 xl:gap-x-4 xl:gap-y-25 mt-6 mb-6 lg:mb-18 xl:mb-26">
            {visiveis.map((pizza, index) => (
              <div
                key={pizza.id}
                // Por linha: 1 no celular, 2 no tablet, 3 a partir de 1024px e 5 a partir de 1280px
                className={`group relative w-full max-w-75 sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] xl:w-[calc((100%-4rem)/5)] ${degraus3[index % 3]} ${degraus5[index % 5]}`}>
                  <FeaturedCard
                  pizza={pizza}
                  tamanho={tamanhos[pizza.id] ?? tamanhoInicial(pizza)}
                  onTamanhoChange={(tamanho) => setTamanhos((atual) => ({ ...atual, [pizza.id]: tamanho }))}
                />
              </div>
            ))}
            {visiveis.length === 0 && (
              <p className="w-full py-16 text-center text-[#A3A3A3] font-secondary">Nenhuma promoção nesta categoria no momento.</p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

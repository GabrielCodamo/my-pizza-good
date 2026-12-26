"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import FeaturedCard from "@/components/pizza/featured-card"
import { tamanhoInicial, type Categoria, type Pizza, type Tamanho } from "@/lib/pizza"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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
      {/* VERSÃO DESKTOP: Oculta em mobile, visível em 'sm' para cima */}
      <section className="flex flex-col bg-back  justify-center items-center w-full">
        <div className=" hidden sm:flex sm:w-full flex-wrap w-70 justify-center gap-2.5 mt-6 items-center ">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              aria-pressed={categoria === cat.id}
              onClick={() => setCategoria(cat.id)}
              className={`py-5 px-6 font-semibold font-secondary text-[15px] rounded-full ${categoria === cat.id
                ? "bg-brand shadow-brand shadow-sm text-DarkNeutral"
                : "bg-[#353534] text-white"}`}>
              {cat.label}
            </Button>
          ))}
        </div>
        {/* VERSÃO MOBILE: Visível apenas em 'sm' (abaixo de 640px) */}
        <div className="sm:hidden w-45 font-secondary font-semibold">
          <Select value={categoria} onValueChange={setCategoria}>
            <SelectTrigger aria-label="Categoria" className="w-full h-14 bg-[#1a1a1a] border-none text-[13px] text-white rounded-md focus:ring-brand ring-offset-0">
              <SelectValue placeholder="Selecione a categoria" />
            </SelectTrigger>
            <SelectContent className="bg-[#1a1a1a] border-[#333] text-white rounded-md">
              {categories.map((cat) => (
                <SelectItem
                  key={cat.id}
                  value={cat.id}
                  className="focus:bg-brand focus:text-white p-2 text-[13px] font-semibold font-secondary"
                >
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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

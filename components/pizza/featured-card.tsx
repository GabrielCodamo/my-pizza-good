import Image from "next/image"
import { MdAddShoppingCart } from "react-icons/md"
import { useAdicionar } from "@/components/carrinho/usar-adicionar"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { calcularPreco, formatarPreco, type Pizza, type Tamanho } from "@/lib/pizza"

type Props = {
  pizza: Pizza
  tamanho?: Tamanho
  onTamanhoChange: (tamanho: Tamanho) => void
}

export default function FeaturedCard({ pizza, tamanho, onTamanhoChange }: Props) {
  const adicionar = useAdicionar()
  const preco = calcularPreco(pizza, tamanho)
  const desconto = preco?.antigo ? Math.round((1 - preco.atual / preco.antigo) * 100) : 0

  return (
    <Card className="h-full gap-0 py-0 rounded-2xl bg-[#1F1F1F] ring-white/10 cursor-pointer transition duration-300 group-hover:-translate-y-1 group-hover:ring-brand/60 group-hover:shadow-[0_16px_40px_-12px_rgba(255,83,82,0.35)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
      <div className="relative h-52 shrink-0 overflow-hidden">
        <Image
          src={pizza.fotoUrl}
          alt={`Pizza ${pizza.nome}`}
          fill
          sizes="300px"
          className="object-cover mask-b-from-50% mask-b-to-95% mask-no-repeat"
        />
        {/* Escurece o topo para as etiquetas ficarem legíveis; embaixo, a própria foto some no fundo do card */}
        <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-black/40 to-transparent" />
        <span className="absolute top-3 left-3 uppercase text-[10px] py-1 px-3 text-white font-secondary font-semibold bg-black/60 backdrop-blur-sm rounded-full">
          {pizza.categoria}
        </span>
        <span className="absolute top-3 right-3 text-xs py-1 px-3 text-black font-secondary font-bold bg-[#FABD00] rounded-full">
          {desconto > 0 ? `-${desconto}%` : "Promoção"}
        </span>
      </div>
      <CardHeader className="pt-1 gap-2">
        <CardTitle className="text-white font-primary font-bold text-lg">{pizza.nome}</CardTitle>
        <CardDescription className="text-[#B5B5B5] font-secondary text-[13px] leading-relaxed">{pizza.descricao}</CardDescription>
      </CardHeader>
      <div className="mt-auto flex flex-col gap-4 p-4">
        <div role="group" aria-label={`Tamanho da ${pizza.nome}`} className="flex items-center gap-3">
          <span className="text-brand/65 font-primary text-xs">TAMANHO</span>
          <div className="bg-[#1A1A1A] rounded-md h-9 flex justify-center items-center p-2">
            {pizza.tamanhos.map(({ tamanho: size }) => (
              <button
                key={size}
                type="button"
                aria-pressed={size === tamanho}
                onClick={() => onTamanhoChange(size)}
                className={`cursor-pointer w-6 h-6 text-xs font-secondary ${size === tamanho
                  ? "text-white bg-[#353534] rounded-sm"
                  : "rounded-xs bg-[#1a1a1a] text-gray-400 font-bold"}`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-end justify-between border-t border-white/10 pt-4">
          <div className="flex flex-col font-secondary">
            {preco?.antigo != null && (
              <s className="text-[#9A9A9A] text-xs">{formatarPreco(preco.antigo)}</s>
            )}
            <span className="text-[#FABD00] text-2xl leading-tight font-extrabold">{preco ? formatarPreco(preco.atual) : "Indisponível"}</span>
          </div>
          <button
            type="button"
            aria-label={`Adicionar ${pizza.nome} ao carrinho`}
            disabled={!preco}
            onClick={() => tamanho && adicionar({ tipo: "pronta", pizzaId: pizza.id, tamanho }, pizza.nome)}
            className="bg-brand w-11 h-11 flex justify-center items-center rounded-xl cursor-pointer text-DarkNeutral transition-colors hover:bg-[#FF7A7A]"
          >
            <MdAddShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Card>
  )
}

import Image from "next/image"
import { Check } from "lucide-react"
import { corDaCategoria, type Pizza } from "@/lib/pizza"

type Props = {
  pizza: Pizza
  /** Ordem em que foi escolhida; -1 = não escolhida */
  posicao: number
  /** Quantos sabores já foram escolhidos */
  total: number
  aoEscolher: () => void
}

export default function SaborCard({ pizza, posicao, total, aoEscolher }: Props) {
  const escolhida = posicao >= 0

  return (
    <button type="button" aria-pressed={escolhida} onClick={aoEscolher}
      className={`group flex flex-col overflow-hidden rounded-2xl text-left ring-1 cursor-pointer transition ${escolhida ? "bg-[#2A2A2A] ring-2 ring-brand" : "bg-[#1F1F1F] ring-white/10 hover:ring-brand/50"}`}>
      <span className="relative block h-36 w-full shrink-0">
        <Image src={pizza.fotoUrl} alt="" fill sizes="(min-width: 1280px) 280px, (min-width: 420px) 50vw, 100vw"
          className="object-cover mask-b-from-50% mask-b-to-95% mask-no-repeat" />
        <span className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${corDaCategoria[pizza.categoria]}`}>{pizza.categoria}</span>
        {escolhida && (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-DarkNeutral">
            <Check aria-hidden strokeWidth={3} className="size-3" />
            {total > 1 ? `${posicao + 1}ª metade` : "Inteira"}
          </span>
        )}
      </span>
      <span className="flex flex-col gap-1.5 px-4 pt-1 pb-5">
        <span className="font-primary font-bold text-white">{pizza.nome}</span>
        <span className="text-xs leading-relaxed text-[#B5B5B5]">{pizza.descricao}</span>
      </span>
    </button>
  )
}

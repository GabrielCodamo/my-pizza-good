import Image from "next/image"
import { MdAddShoppingCart } from "react-icons/md"
import { useAdicionar } from "@/components/carrinho/usar-adicionar"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { calcularPreco, corDaCategoria, formatarPreco, type Pizza, type Tamanho } from "@/lib/pizza"

type Props = {
  pizza: Pizza
  tamanho?: Tamanho
  onTamanhoChange: (tamanho: Tamanho) => void
}

export default function MenuCard({ pizza, tamanho, onTamanhoChange }: Props) {
  const adicionar = useAdicionar()
  const preco = calcularPreco(pizza, tamanho)

  return (
    <Card className="relative overflow-visible w-full max-w-80 sm:max-w-none flex min-h-98 justify-center items-center bg-[#2A2A2A] rounded-3xl shadow-[0px_10px_20px_rgba(0,0,0,0.19),0px_6px_6px_rgba(0,0,0,0.23)]">
      <div className="flex absolute -top-10 left-1/2 translate-x-[-47%] w-48 h-48 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]">
        <Image
          src={pizza.fotoUrl}
          alt={`Pizza ${pizza.nome}`}
          width={180}
          height={180}
          loading="eager"
          className="w-45 h-45 object-cover rounded-full"
        />
      </div>
      <span className={`absolute uppercase rounded-full top-5 right-4 px-3 text-[9.5px] font-semibold font-secondary py-1 ${corDaCategoria[pizza.categoria]}`}>
        {pizza.categoria}
      </span>
      <CardHeader className="flex text-center flex-1 justify-start items-center flex-col w-full mt-33">
        <CardTitle className="font-primary text-2xl text-white">{pizza.nome}</CardTitle>
        <CardDescription className="font-secondary text-xs w-full flex items-center justify-center pt-2">{pizza.descricao}</CardDescription>
      </CardHeader>
      <div className="flex flex-col justify-center items-center">
        <p className="text-[#737373] font-bold font-secondary uppercase text-[9px]">selecione o tamanho</p>
        <div className="flex justify-between items-center w-full gap-2 py-2">
          {pizza.tamanhos.map(({ tamanho: size }) => (
            <button
              key={size}
              type="button"
              aria-pressed={size === tamanho}
              onClick={() => onTamanhoChange(size)}
              className={`cursor-pointer font-secondary font-semibold text-white text-xs w-5 rounded-full px-4 py-2 flex justify-center border ${size === tamanho
                ? "bg-brand border-transparent"
                : "border-[#737373] hover:border-brand"}`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col w-full items-center">
        <p className="text-brand/65 font-secondary text-xs uppercase">Preço:</p>
        <div className="flex flex-row gap-5 justify-center items-center">
          {preco?.antigo != null && (
            <s className="text-gray-400 text-xs font-secondary">{formatarPreco(preco.antigo)}</s>
          )}
          <span className="text-[#FABD00] text-xl font-secondary font-black">{preco ? formatarPreco(preco.atual) : "Indisponível"}</span>
          <button
            type="button"
            aria-label={`Adicionar ${pizza.nome} ao carrinho`}
            disabled={!preco}
            onClick={() => tamanho && adicionar({ tipo: "pronta", pizzaId: pizza.id, tamanho }, pizza.nome)}
            className="group bg-[#353534] w-9 h-9 flex justify-center items-center cursor-pointer hover:bg-brand rounded-full"
          >
            <MdAddShoppingCart className="w-4 h-4 group-hover:text-white text-brand" />
          </button>
        </div>
      </div>
    </Card>
  )
}

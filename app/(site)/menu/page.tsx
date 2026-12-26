import Image from "next/image"
import { connection } from "next/server"
import Cardapio from "@/components/pizza/cardapio"
import { buscarCardapio } from "@/lib/pizzas"
import photowhat from "@/public/image/What.png"

export default async function MenuPage() {
    // Busca no banco a cada visita, em vez de congelar os dados no build
    await connection()
    const pizzas = await buscarCardapio()

    return (
        <div className=" bg-back w-full">
            <div className="pt-6 px-5 sm:px-10 w-full max-w-360 mx-auto">
                <div className="mb-2 w-full">
                    <h1 className="uppercase text-white text-[19px] sm:text-3xl font-primary font-black">Recomendações</h1>
                    <span className="uppercase font-black italic text-brand font-primary text-[19px] sm:text-3xl">Selecione Abaixo:</span>
                </div>
                <p className="font-secondary text-texto-fraco text-[12px] sm:text-base">Preparadas sob o calor da lareira, nossas pizzas utilizam massa fermentada por 72 horas e ingredientes provenientes de produtores artesanais.</p>
            </div>
            <section className="w-full max-w-360 mx-auto px-5 sm:px-10">
                <Cardapio pizzas={pizzas} />
                {/* Banner de contato: mesma largura da grid de cima */}
                <div className="relative overflow-hidden rounded-3xl flex items-center w-full max-w-80 sm:max-w-none mx-auto min-h-80 mb-12">
                    <Image
                        src={photowhat}
                        alt=""
                        fill
                        sizes="(min-width: 1440px) 1360px, 100vw"
                        className="object-cover opacity-30 select-none pointer-events-none"
                    />
                    <div className="relative flex flex-col items-start py-10 px-6 sm:px-8">
                        <span className="text-brand select-none uppercase font-secondary font-semibold text-xs">Tem alguma dúvida?</span>
                        <h2 className="text-white mt-2 text-3xl sm:text-5xl font-black font-secondary">FALE CONOSCO.</h2>
                        <p className="font-secondary text-[#D4D4D4] text-sm sm:text-base mt-6 max-w-130">Precisa de ajuda com um pedido, tem interesse em serviços de catering ou simplesmente quer compartilhar sua experiência? Nossa equipe está aqui para ajudá-lo(a) a saborear a fatia perfeita.</p>
                        <button className="mt-5 hover:scale-105 transition-all duration-300 font-secondary cursor-pointer text-white bg-brand px-6 py-4 rounded-full">WhatsApp Support</button>
                    </div>
                </div>
            </section>
        </div>
    )
}
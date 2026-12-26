import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import perfilPizza from "@/public/image/imagebackPizza.png";
import { Button } from "@/components/ui/button";
import Promocoes from "@/components/pizza/promocoes";
import { buscarPromocoes } from "@/lib/pizzas";

export default async function Home() {
  // Busca no banco a cada visita, em vez de congelar os dados no build
  await connection()
  const pizzas = await buscarPromocoes()

  return (
    <main className="flex flex-col w-full">
      <section className="relative w-full h-screen  flex items-center justify-center bg-back overflow-hidden">
        <div className=" absolute inset-0 w-full">
          <Image
            src={perfilPizza} // Use a imagem que geramos
            alt="Pizza Background"
            preload
            fill
            className="object-cover opacity-10 h-full select-none pointer-events-none "
          />
        </div>
        <div className="absolute inset-0 pointer-events-none 
                   bg-[linear-gradient(to_bottom,rgba(19,19,19,0)_60%,rgba(19,19,19,1)_100%)] " />
        <div className="relative flex flex-col justify-center items-center">
          <div className=" text-3xl sm:text-5xl md:text-6xl font-black font-primary flex flex-col justify-center items-center w-full">
            <h1 className=" flex justify-center text-white">A Autêntica Pizza </h1>
            <span className="text-white flex justify-center font-black font-primary">Italiana</span>
          </div>
          <h2 className="text-brand text-3xl sm:text-5xl md:text-6xl font-black italic drop-shadow-md flex">
            Na Sua Mesa
          </h2>
          <div className="flex justify-center items-center ">
            <div className="text-brand  sm:mt-6 sm:mb-6 mb-4 sm:w-full max-w-lg flex flex-col justify-center items-center font-primary sm:p-2 rounded-lg">
              <p className="sm:flex justify-center items-center w-full hidden sm:text-[14px] md:text-base"> Massa de fermentação natural, ingredientes selecionados e o calor perfeito do forno a lenha.</p>
            </div>
          </div>
          <Button asChild className="bg-brand [a]:hover:bg-brand/85 text-DarkNeutral font-semibold md:text-md py-5 px-7 rounded-full">
            <Link href="/menu">Ver Cardápio</Link>
          </Button>
        </div>
      </section>
      <Promocoes pizzas={pizzas} />
    </main>
  );
}

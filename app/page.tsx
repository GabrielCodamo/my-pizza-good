"use client"

import Image from "next/image";
import perfilPizza from "@/public/image/imagebackPizza.png";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import photo1 from "@/public/image/photo1.png"
import photo2 from "@/public/image/photo2.png"
import photo3 from "@/public/image/photo3.png"
import { MdAddShoppingCart } from "react-icons/md";
import { useState } from "react"
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function Home() {

  const [selectedSize, setselectedSize] = useState("M")
  const [selectedSizeOne, setselectedSizeOne] = useState('G')
  const [valuebutton, setValueButton] = useState("Salgada")


  const [active, setActive] = useState("salgada")

  const arrrayButton = [
    "Todas",
    "Salgada",
    "Doce",
    "Vegana"
  ]
  const categories = [
    { id: "todas", label: "Todas" },
    { id: "salgada", label: "Salgada" },
    { id: "doce", label: "Doce" },
    { id: "vegana", label: "Vegana" },
  ]

  const handleClick = (item: string) => {
    setValueButton(item)
  }


  return (
    <main className="flex flex-col w-full">
      <section className="relative w-full h-screen  flex items-center justify-center bg-back overflow-hidden">
        <div className=" absolute inset-0 w-full">
          <Image
            src={perfilPizza} // Use a imagem que geramos
            alt="Pizza Background"
            priority
            fill
            quality={100}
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
          <Link href={"/menu"} passHref>
            <Button className=" bg-brand text-DarkNeutral font-semibold md:text-md py-5 px-7 rounded-full">
              <div className="flex justify-center items-center">
                Ver Cardápio
              </div>
            </Button>
          </Link>
        </div>
      </section>
      {/* VERSÃO DESKTOP: Oculta em mobile, visível em 'sm' para cima */}
      <section className="flex flex-col bg-back  justify-center items-center w-full">
        <div className=" hidden sm:flex sm:w-full flex-wrap w-70 justify-center gap-2.5 mt-6 items-center ">
          {
            arrrayButton.map((item, index) => (
              <div key={index} className="flex">
                <Button
                  onClick={() => handleClick(item)}
                  className={`flex ${valuebutton === item
                    ? "bg-brand shadow-brand shadow-sm py-5 px-6 font-semibold font-secondary text-[15px] text-DarkNeutral rounded-full flex"
                    : "bg-[#353534] flex py-5 px-6 font-semibold font-secondary text-[15px] text-white rounded-full "
                    }`}>
                  {item}
                </Button>
              </div>
            ))
          }
        </div>
        {/* VERSÃO MOBILE: Visível apenas em 'sm' (abaixo de 640px) */}
        <div className="sm:hidden w-45 font-secondary font-semibold">
          <Select value={active} onValueChange={setActive}>
            <SelectTrigger className="w-full h-14 bg-[#1a1a1a] border-none text-[13px] text-white rounded-md focus:ring-brand ring-offset-0">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 sm:px-10 gap-5 mt-6 mb-6 h-full ">
            <div className="group">
              <Card
                className="group-hover:bg-[#353534] bg-[#2A2A2A] pt-0 w-70 lg:w-75 h-100 cursor-default">
                <div className="relative flex h-45 group-hover:scale-105 duration-300 transition-all ">
                  <Image
                    src={photo1}
                    alt="foto das primeira pizza em exibição"
                    priority
                    width={700}
                    height={700}
                    quality={100}
                    className="object-cover bg-center w-full"
                  />

                </div>
                <div className="absolute uppercase text-[9.5px] my-2 mx-2 py-0.5 px-3 text-[DarkNeutral] font-secondary font-semibold bg-brand rounded-full">
                  salgada
                </div>
                <CardHeader className="">
                  <CardTitle className="text-white font-primary">Margherita Speciale</CardTitle>
                  <CardDescription className="text-brand/65 font-secondary text-xs">Molho de tomate pelati, mozzarella de búfala fresca, manjericão selecionado e um fio de azeite trufado.</CardDescription>
                </CardHeader>
                <CardContent className="flex">
                  <div className="flex items-center gap-3 ">
                    <span className=" text-brand/65 font-primary text-xs">TAMANHO</span>
                    <div className="bg-[#1A1A1A] rounded-md w-full h-9 flex justify-center items-center p-2">
                      {
                        ['P', 'M', 'G'].map((size) => (
                          <button
                            onClick={() => setselectedSize(size)}
                            key={size}
                            className={`${size === selectedSize ? "w-6  h-6 text-white bg-[#353534] font-secondary rounded-sm text-xs" : "w-6 h-6 rounded-xs bg-[#1a1a1a] text-gray-400 text-xs font-bold font-secondary"}`} >
                            {size}
                          </button>
                        ))
                      }
                    </div>
                  </div>
                </CardContent>
                <div className="flex flex-row ml-4 w-full justify-between pr-9">
                  <div className="flex flex-col ">
                    <p className="text-brand/65 font-secondary text-xs">A partir de:</p>
                    <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 65,00</span>
                  </div>
                  <div className="flex justify-center items-center">
                    <button className="bg-brand/85 shadow-md shadow-brand w-8 h-8 flex justify-center items-center rounded-md cursor-pointer hover:bg-brand">
                      <MdAddShoppingCart className="w-4 h-4 " />
                    </button>
                  </div>
                </div>
              </Card>
            </div>
            <div className="group mt-6">
              <Card
                className="group-hover:bg-[#353534] bg-[#2A2A2A] pt-0  w-70 md:w-75 h-100 cursor-default">
                <div className="relative flex h-45 group-hover:scale-105 duration-300 transition-all ">
                  <Image
                    src={photo2}
                    alt="foto das primeira pizza em exibição"
                    priority
                    width={700}
                    height={700}
                    quality={100}
                    className="object-cover bg-center w-full"
                  />
                </div>
                <div className="absolute uppercase text-[9.5px] my-2 mx-2 py-0.5 px-3 text-[DarkNeutral] font-secondary font-semibold bg-brand rounded-full">
                  salgada
                </div>
                <CardHeader className="">
                  <CardTitle className="text-white font-primary">Pepperoni Rústico</CardTitle>
                  <CardDescription className="text-brand/65 font-secondary text-xs">Fatias duplas de pepperoni artesanal curado, mozzarella fior di latte, cebola roxa assada e mel picante.</CardDescription>
                </CardHeader>
                <CardContent className="flex">
                  <div className="flex items-center gap-3 ">
                    <span className=" text-brand/65 font-primary text-xs">TAMANHO</span>
                    <div className="bg-[#1A1A1A]  rounded-md w-full h-9 flex justify-center items-center p-2">
                      {
                        ['P', 'M', 'G'].map((size) => (
                          <button
                            onClick={() => setselectedSizeOne(size)}
                            key={size}
                            className={`${size === selectedSizeOne ? "w-6  h-6 text-white bg-[#353534] font-secondary rounded-sm text-xs" : "w-6 h-6 rounded-xs bg-[#1a1a1a] text-gray-400 text-xs font-bold font-secondary"}`} >
                            {size}
                          </button>
                        ))
                      }
                    </div>
                  </div>
                </CardContent>
                <div className="flex flex-row ml-4 w-full justify-between pr-9">
                  <div className="flex flex-col ">
                    <p className="text-brand/65 font-secondary text-xs">A partir de:</p>
                    <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 65,00</span>
                  </div>
                  <div className="flex justify-center items-center">
                    <button className="bg-brand/85 shadow-md shadow-brand w-8 h-8 flex justify-center items-center rounded-md cursor-pointer hover:bg-brand">
                      <MdAddShoppingCart className="w-4 h-4 " />
                    </button>
                  </div>
                </div>
              </Card>
            </div>
            <div className="group mt-12">
              <Card
                className="group-hover:bg-[#353534] bg-[#2A2A2A] pt-0  w-70 md:w-75 h-100 cursor-defaul">
                <div className="relative flex h-45 group-hover:scale-105 duration-300 transition-all ">
                  <Image
                    src={photo3}
                    alt="foto das primeira pizza em exibição"
                    priority
                    width={700}
                    height={700}
                    quality={100}
                    className="object-cover bg-center w-full"
                  />
                </div>
                <div className="absolute uppercase text-[9.5px] my-2 mx-2 py-0.5 px-3 text-[DarkNeutral] font-secondary font-semibold bg-brand rounded-full">
                  salgada
                </div>
                <CardHeader className="">
                  <CardTitle className="text-white font-primary">Quattro Formaggi</CardTitle>
                  <CardDescription className="text-brand/65 font-secondary text-xs">Gorgonzola doce, parmesão curado 24 meses, provolone defumado e mozzarella sobre base branca.</CardDescription>
                </CardHeader>
                <CardContent className="flex">
                  <div className="flex items-center gap-3 ">
                    <span className=" text-brand/65 font-primary text-xs">TAMANHO</span>
                    <div className="bg-[#1A1A1A]  rounded-md w-full h-9 flex justify-center items-center p-2">
                      {
                        ['P', 'M', 'G'].map((size) => (
                          <button
                            onClick={() => setselectedSize(size)}
                            key={size}
                            className={`${size === selectedSize ? "w-6  h-6 text-white bg-[#353534] font-secondary rounded-sm text-xs" : "w-6 h-6 rounded-xs bg-[#1a1a1a] text-gray-400 text-xs font-bold font-secondary"}`} >
                            {size}
                          </button>
                        ))
                      }
                    </div>
                  </div>
                </CardContent>
                <div className="flex flex-row ml-4 w-full justify-between pr-9">
                  <div className="flex flex-col ">
                    <p className="text-brand/65 font-secondary text-xs">A partir de:</p>
                    <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 65,00</span>
                  </div>
                  <div className="flex justify-center items-center">
                    <button className="bg-brand/85 shadow-md shadow-brand w-8 h-8 flex justify-center items-center rounded-md cursor-pointer hover:bg-brand">
                      <MdAddShoppingCart className="w-4 h-4 " />
                    </button>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

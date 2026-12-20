"use client"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Image from "next/image"
import { useState } from "react"
import { MdAddShoppingCart } from "react-icons/md"
import image1 from "@/public/image/Imagem.png"
import image2 from "@/public/image/Imagem2.png"
import image3 from "@/public/image/Imagem3.png"
import image4 from "@/public/image/Imagem4.png"
import image5 from "@/public/image/Imagem5.png"
import image6 from "@/public/image/Imagem6.png"
import photowhat from "@/public/image/What.png"


export default function MenuPage() {
    const buttonSelected = [
        "Todas",
        "Salgadas",
        "Doces",
        "Veganas",
        "Promoções"
    ]

    const [modifyButton, setModifyButton] = useState("Todas")
    const [modifySize, setModifySize] = useState('M')


    function handleClick(item: string) {
        setModifyButton(item)
    }

    function handleClickSize(item: string) {
        setModifySize(item)
    }


    return (
        <div className=" bg-back w-full">
            <div className="pt-6 pl-6.5 pr-8 w-full">
                <div className="mb-2 w-full">
                    <h1 className="uppercase text-white text-[19px] sm:text-3xl font-primary font-black">Recomendações</h1>
                    <span className="uppercase font-black italic text-brand font-primary text-[19px] sm:text-3xl">Selecione Abaixo:</span>
                </div>
                <p className=" text-[#A3A3A3] text-[12px] sm:text-base">Preparadas sob o calor da lareira, nossas pizzas utilizam massa fermentada por 72 horas e ingredientes provenientes de produtores artesanais.</p>
            </div>
            <section className="w-full">
                <div className="flex flex-wrap text-white mt-12 ml-10 gap-3 font-secondary ">
                    {
                        buttonSelected.map((item) => (
                            <div key={item} className="flex justify-center items-center">
                                <Button
                                    onClick={() => handleClick(item)}
                                    className={`rounded-full py-5 px-6 text-[12px] sm:text-[15px] flex
                                    ${item === modifyButton
                                            ? "bg-brand shadow-brand shadow-sm"
                                            : "bg-[#353534]"}`}>
                                    {item}
                                </Button>
                            </div>
                        ))
                    }
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mt-12 mb-12 gap-8 ">
                    <Card className="relative overflow-visible w-80 flex h-98 justify-center items-center bg-[#2A2A2A] rounded-3xl shadow-[0px_10px_20px_rgba(0,0,0,0.19),0px_6px_6px_rgba(0,0,0,0.23)]">
                        <div className="flex absolute -top-10 left-1/2 translate-x-[-47%] w-48 h-48 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]">
                            <Image src={image1}
                                priority
                                quality={100}
                                width={700}
                                height={700}
                                alt="Imagem Margherita Classica "
                                className="w-45 h-45 object-cover rounded-full" />
                        </div>
                        <span className="absolute bg-brand rounded-full text-white top-5 right-4 px-3 text-[9.5px] font-semibold font-secondary py-1">SALGADA</span>
                        <CardHeader className="flex text-center h-full justify-center  items-center flex-col w-full mt-27">
                            <CardTitle className="font-primary text-2xl text-white">Margherita Classica</CardTitle>
                            <CardDescription className="text-xs w-full flex items-center  justify-center pt-2">Tomates San Marzano DOP, mussarela de búfala, manjericão fresco e azeite extra virgem.</CardDescription>
                        </CardHeader>
                        <div className="flex flex-col justify-center items-center ">
                            <p className="text-[#737373] font-bold font-secondary uppercase text-[9px]">selecione o tamanho</p>
                            <div className="flex justify-between items-center w-full gap-2 py-2">
                                {
                                    ['P', 'M', 'G', 'GG'].map((item) => (
                                        <div key={item} className="flex justify-center items-center">
                                            <button
                                                onClick={() => handleClickSize(item)}
                                                className={`cursor-pointer  font-secondary font-semibold text-white  text-xs w-5 rounded-full px-4 py-2 flex justify-center ${item === modifySize
                                                    ? "hover:bg-brand bg-brand border border-transparent"
                                                    : "border-[#737373] border hover:border-brand"}`}>
                                                {item}
                                            </button>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                        <div className="flex flex-col  w-full items-center">
                            <p className="text-brand/65 font-secondary text-xs uppercase">A partir de:</p>
                            <div className="flex flex-row gap-5 justify-center items-center">
                                <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 48,00</span>
                                <div className="flex group ">
                                    <button className="bg-[#353534] w-9 h-9 flex justify-center items-center  cursor-pointer  group-hover:bg-brand  rounded-full">
                                        <MdAddShoppingCart className="w-4 h-4 group-hover:text-white text-brand " />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>
                    <Card className="relative overflow-visible w-80 flex h-98 justify-center items-center bg-[#2A2A2A] rounded-3xl shadow-[0px_10px_20px_rgba(0,0,0,0.19),0px_6px_6px_rgba(0,0,0,0.23)]">
                        <div className="flex absolute -top-10 left-1/2 translate-x-[-47%]  w-48 h-48 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]">
                            <Image src={image2}
                                priority
                                quality={100}
                                width={700}
                                height={700}
                                alt="Imagem Margherita Classica "
                                className="w-45 h-45 object-cover rounded-full" />
                        </div>
                        <span className="absolute bg-brand rounded-full text-white top-5 right-4 px-3 text-[9.5px] font-semibold font-secondary py-1">SALGADA</span>
                        <CardHeader className="flex text-center h-full justify-center items-center flex-col w-full mt-27">
                            <CardTitle className="font-primary text-2xl text-white">Truffle Noir</CardTitle>
                            <CardDescription className="text-xs w-full flex items-center justify-center pt-2">Base cremosa de trufa negra, cogumelos silvestres assados, queijo taleggio e tomilho.</CardDescription>
                        </CardHeader>
                        <div className="flex flex-col justify-center items-center ">
                            <p className="text-[#737373] font-bold font-secondary uppercase text-[9px]">selecione o tamanho</p>
                            <div className="flex justify-between items-center w-full gap-2 py-2">
                                {
                                    ['P', 'M', 'G', 'GG'].map((item) => (
                                        <div key={item} className="flex justify-center items-center">
                                            <button
                                                onClick={() => handleClickSize(item)}
                                                className={`cursor-pointer  font-secondary font-semibold text-white  text-xs w-5 rounded-full px-4 py-2 flex justify-center ${item === modifySize
                                                    ? "hover:bg-brand bg-brand border border-transparent"
                                                    : "border-[#737373] border hover:border-brand"}`}>
                                                {item}
                                            </button>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                        <div className="flex flex-col  w-full items-center">
                            <p className="text-brand/65 font-secondary text-xs uppercase">A partir de:</p>
                            <div className="flex flex-row gap-5 justify-center items-center">
                                <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 72,00</span>
                                <div className="flex group ">
                                    <button className="bg-[#353534] w-9 h-9 flex justify-center items-center  cursor-pointer  group-hover:bg-brand  rounded-full">
                                        <MdAddShoppingCart className="w-4 h-4 group-hover:text-white text-brand " />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>
                    <Card className="relative overflow-visible w-80 flex h-98 justify-center items-center bg-[#2A2A2A] rounded-3xl shadow-[0px_10px_20px_rgba(0,0,0,0.19),0px_6px_6px_rgba(0,0,0,0.23)]">
                        <div className="flex absolute -top-10 left-1/2 translate-x-[-47%] w-48 h-48 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]">
                            <Image src={image3}
                                priority
                                quality={100}
                                width={700}
                                height={700}
                                alt="Imagem Margherita Classica "
                                className="w-45 h-45 object-cover rounded-full" />
                        </div>
                        <span className="absolute bg-emerald-400 rounded-full text-[#003029] top-5 right-4 px-3 text-[9.5px] font-semibold font-secondary py-1">VEGANA</span>
                        <CardHeader className="flex text-center h-full justify-center items-center flex-col w-full mt-27">
                            <CardTitle className="font-primary text-2xl text-white">Pesto Verde</CardTitle>
                            <CardDescription className="text-xs w-full flex items-center justify-center pt-2">Pesto de amêndoas caseiro, tomates secos ao sol, pinhões tostados e queijo feta vegano.</CardDescription>
                        </CardHeader>
                        <div className="flex flex-col justify-center items-center ">
                            <p className="text-[#737373] font-bold font-secondary uppercase text-[9px]">selecione o tamanho</p>
                            <div className="flex justify-between items-center w-full gap-2 py-2">
                                {
                                    ['P', 'M', 'G', 'GG'].map((item) => (
                                        <div key={item} className="flex justify-center items-center">
                                            <button
                                                onClick={() => handleClickSize(item)}
                                                className={`cursor-pointer  font-secondary font-semibold text-white  text-xs w-5 rounded-full px-4 py-2 flex justify-center ${item === modifySize
                                                    ? "hover:bg-brand bg-brand border border-transparent"
                                                    : "border-[#737373] border hover:border-brand"}`}>
                                                {item}
                                            </button>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                        <div className="flex flex-col  w-full items-center">
                            <p className="text-brand/65 font-secondary text-xs uppercase">A partir de:</p>
                            <div className="flex flex-row gap-5 justify-center items-center">
                                <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 64,00</span>
                                <div className="flex group ">
                                    <button className="bg-[#353534] w-9 h-9 flex justify-center items-center  cursor-pointer  group-hover:bg-brand  rounded-full">
                                        <MdAddShoppingCart className="w-4 h-4 group-hover:text-white text-brand " />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>
                    <Card className="relative overflow-visible w-80 flex h-98 justify-center items-center bg-[#2A2A2A] rounded-3xl shadow-[0px_10px_20px_rgba(0,0,0,0.19),0px_6px_6px_rgba(0,0,0,0.23)]">
                        <div className="flex absolute -top-10 left-1/2 translate-x-[-47%]  w-48 h-48 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]">
                            <Image src={image4}
                                priority
                                quality={100}
                                width={700}
                                height={700}
                                alt="Imagem Margherita Classica "
                                className="w-45 h-45 object-cover rounded-full" />
                        </div>
                        <span className="absolute bg-yellow-500 text-[#6A4E00] rounded-full top-5 right-4 px-3 text-[9.5px] font-semibold font-secondary py-1">DOCE</span>
                        <CardHeader className="flex text-center h-full justify-center items-center flex-col w-full mt-27">
                            <CardTitle className="font-primary text-2xl text-white">Hazelnut Dream</CardTitle>
                            <CardDescription className="text-xs w-full flex items-center justify-center pt-2">Creme de avelã com cacau cremoso, morangos orgânicos frescos e pistaches triturados.</CardDescription>
                        </CardHeader>
                        <div className="flex flex-col justify-center items-center ">
                            <p className="text-[#737373] font-bold font-secondary uppercase text-[9px]">selecione o tamanho</p>
                            <div className="flex justify-between items-center w-full gap-2 py-2">
                                {
                                    ['P', 'M', 'G', 'GG'].map((item) => (
                                        <div key={item} className="flex justify-center items-center">
                                            <button
                                                onClick={() => handleClickSize(item)}
                                                className={`cursor-pointer  font-secondary font-semibold text-white  text-xs w-5 rounded-full px-4 py-2 flex justify-center ${item === modifySize
                                                    ? "hover:bg-brand bg-brand border border-transparent"
                                                    : "border-[#737373] border hover:border-brand"}`}>
                                                {item}
                                            </button>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                        <div className="flex flex-col  w-full items-center">
                            <p className="text-brand/65 font-secondary text-xs uppercase">A partir de:</p>
                            <div className="flex flex-row gap-5 justify-center items-center">
                                <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 52,00</span>
                                <div className="flex group ">
                                    <button className="bg-[#353534] w-9 h-9 flex justify-center items-center  cursor-pointer  group-hover:bg-brand  rounded-full">
                                        <MdAddShoppingCart className="w-4 h-4 group-hover:text-white text-brand " />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>
                    <Card className="relative overflow-visible w-80 flex h-98 justify-center items-center bg-[#2A2A2A] rounded-3xl shadow-[0px_10px_20px_rgba(0,0,0,0.19),0px_6px_6px_rgba(0,0,0,0.23)]">
                        <div className="flex absolute -top-10 left-1/2 translate-x-[-47%]  w-48 h-48 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]">
                            <Image src={image5}
                                priority
                                quality={100}
                                width={700}
                                height={700}
                                alt="Imagem Margherita Classica "
                                className="w-45 h-45 object-cover rounded-full" />
                        </div>
                        <span className="absolute bg-brand rounded-full text-white top-5 right-4 px-3 text-[9.5px] font-semibold font-secondary py-1">SALGADA</span>
                        <CardHeader className="flex text-center h-full justify-center items-center flex-col w-full mt-27">
                            <CardTitle className="font-primary text-2xl text-white">Diavola Inferno</CardTitle>
                            <CardDescription className="text-xs w-full flex items-center justify-center pt-2">Salame calabresa picante, ingrediente gourmet italiano, flocos de pimenta, garoa de mel e mussarela.</CardDescription>
                        </CardHeader>
                        <div className="flex flex-col justify-center items-center ">
                            <p className="text-[#737373] font-bold font-secondary uppercase text-[9px]">selecione o tamanho</p>
                            <div className="flex justify-between items-center w-full gap-2 py-2">
                                {
                                    ['P', 'M', 'G', 'GG'].map((item) => (
                                        <div key={item} className="flex justify-center items-center">
                                            <button
                                                onClick={() => handleClickSize(item)}
                                                className={`cursor-pointer  font-secondary font-semibold text-white  text-xs w-5 rounded-full px-4 py-2 flex justify-center ${item === modifySize
                                                    ? "hover:bg-brand bg-brand border border-transparent"
                                                    : "border-[#737373] border hover:border-brand"}`}>
                                                {item}
                                            </button>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                        <div className="flex flex-col  w-full items-center">
                            <p className="text-brand/65 font-secondary text-xs uppercase">A partir de:</p>
                            <div className="flex flex-row gap-5 justify-center items-center">
                                <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 58,00</span>
                                <div className="flex group ">
                                    <button className="bg-[#353534] w-9 h-9 flex justify-center items-center  cursor-pointer  group-hover:bg-brand  rounded-full">
                                        <MdAddShoppingCart className="w-4 h-4 group-hover:text-white text-brand " />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>
                    <Card className="relative overflow-visible w-80 flex h-98 justify-center items-center bg-[#2A2A2A] rounded-3xl shadow-[0px_10px_20px_rgba(0,0,0,0.19),0px_6px_6px_rgba(0,0,0,0.23)]">
                        <div className="flex absolute -top-10 left-1/2 translate-x-[-47%]  w-48 h-48 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]">
                            <Image src={image6}
                                priority
                                quality={100}
                                width={700}
                                height={700}
                                alt="Imagem Margherita Classica "
                                className="w-45 h-45 object-cover rounded-full" />
                        </div>
                        <span className="absolute rounded-full text-[#003029] bg-emerald-400 top-5 right-4 px-3 text-[9.5px] font-semibold font-secondary py-1">VEGANA</span>
                        <CardHeader className="flex text-center h-full justify-center items-center flex-col w-full mt-27">
                            <CardTitle className="font-primary text-2xl text-white">Garden Harvest</CardTitle>
                            <CardDescription className="text-xs w-full flex items-center justify-center pt-2">Pimentões assados, fitas de abobrinha, cebola roxa, azeitonas e creme de castanha de caju.</CardDescription>
                        </CardHeader>
                        <div className="flex flex-col justify-center items-center ">
                            <p className="text-[#737373] font-bold font-secondary uppercase text-[9px]">selecione o tamanho</p>
                            <div className="flex justify-between items-center w-full gap-2 py-2">
                                {
                                    ['P', 'M', 'G', 'GG'].map((item) => (
                                        <div key={item} className="flex justify-center items-center">
                                            <button
                                                onClick={() => handleClickSize(item)}
                                                className={`cursor-pointer  font-secondary font-semibold text-white  text-xs w-5 rounded-full px-4 py-2 flex justify-center ${item === modifySize
                                                    ? "hover:bg-brand bg-brand border border-transparent"
                                                    : "border-[#737373] border hover:border-brand"}`}>
                                                {item}
                                            </button>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                        <div className="flex flex-col  w-full items-center">
                            <p className="text-brand/65 font-secondary text-xs uppercase">A partir de:</p>
                            <div className="flex flex-row gap-5 justify-center items-center">
                                <span className="text-[#FABD00] text-xl font-secondary font-black">R$ 54,00</span>
                                <div className="flex group ">
                                    <button className="bg-[#353534] w-9 h-9 flex justify-center items-center  cursor-pointer  group-hover:bg-brand  rounded-full">
                                        <MdAddShoppingCart className="w-4 h-4 group-hover:text-white text-brand " />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </section>
            {/* <div className={`p-10 relative flex w-full justify-center `}>
                <Image
                    src={photowhat}
                    alt="clique no botão para contato"
                    priority
                    quality={100}
                    width={800}
                    height={800}
                    className="w-250 h-80 object-cover object- opacity-30"
                />
                <div className="absolute w-250 py-10 px-8 flex flex-col h-80 justify-center">
                    <span className=" text-brand select-none uppercase font-secondary font-semibold text-xs">Tem alguma dúvida?</span>
                    <h2 className="text-white mt-2 text-5xl font-black font-secondary">FALE CONOSCO.</h2>
                    <p className="font-secondary text-[#D4D4D4] mt-6 w-130">Precisa de ajuda com um pedido, tem interesse em serviços de catering ou simplesmente quer compartilhar sua experiência? Nossa equipe está aqui para ajudá-lo(a) a saborear a fatia perfeita.</p>
                    <div className="flex mt-5 ">
                        <button className=" hover:scale-105 tracking-all duration-300 font-secondary cursor-pointer text-white bg-brand px-6 py-4 rounded-full">WhatsApp Support</button>
                    </div>
                </div>
            </div> */}
        </div>
    )
}
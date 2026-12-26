"use client"

import Image from "next/image"
import Link from "next/link"
import { CircleUserRound, LogIn, UserPlus, X } from "lucide-react"
import { AiOutlineWhatsApp } from "react-icons/ai"
import { FaFacebookF } from "react-icons/fa"
import { FaXTwitter } from "react-icons/fa6"
import { GiKnifeFork } from "react-icons/gi"
import { PiPizzaBold } from "react-icons/pi"
import { BotaoAbrirMenu, DireitosReservados } from "@/components/header/partes"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import What from "@/public/image/What.png"

// Menu de quem ainda não entrou: entrar e cadastrar
export default function MenuVisitante() {
    return (
        <>
            {/* Computador */}
            <div className="hidden md:flex bg-barra justify-center items-center">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild className="focus-within:outline-none ">
                        <button
                            className="relative flex justify-center items-center h-10 w-10 rounded-xl focus:ring-0 focus-visible:ring-offset-0 focus-visible:ring-0 focus:shadow-none hover:bg-transparent"
                        >
                            <CircleUserRound className="h-5 w-5 select-none text-red-500" />
                            <span className="sr-only">Conta</span>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        sideOffset={12}
                        className="w-64 rounded-2xl bg-back/10 backdrop-blur-2xl p-2 focus:ring-0 focus-visible:ring-offset-0 focus-visible:ring-0 border-2 border-red-600 focus:shadow-none hover:bg-transparent font-secondary"
                    >
                        <div className="px-3 py-2 mb-1">
                            <p className="text-xs uppercase tracking-widest text-red-500 font-bold">
                                Acessar Conta
                            </p>
                        </div>
                        <DropdownMenuItem asChild
                            className="group flex hover:border-2 border-2 border-transparent hover:border-white ring-0 focus:text-white items-center gap-4 rounded-xl px-3 py-3 cursor-pointer transition-all duration-200 "
                        >
                            <Link href="/login">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10  transition-colors duration-200">
                                <LogIn className="h-5 w-5 text-white " />
                            </div>
                            <div className="flex flex-col gap-0.5 ">
                                <span className="font-semibold text-sm text-white">
                                    Entrar
                                </span>
                                <span className="text-xs text-white ">
                                    Acesse sua conta
                                </span>
                            </div>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1.5 bg-border/50" />
                        <DropdownMenuItem asChild
                            className="group flex hover:border-2 border-2 border-transparent hover:border-white items-center gap-4 rounded-xl px-3 py-3 cursor-pointer transition-all duration-200"
                        >
                            <Link href="/cadastro">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors duration-200">
                                <UserPlus className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <span className="font-semibold text-sm text-white">
                                    Cadastrar
                                </span>
                                <span className="text-xs text-white">
                                    Crie sua conta gratis
                                </span>
                            </div>
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            {/* Celular */}
            <div className="flex md:hidden bg-barra justify-center items-center">
                <Drawer
                    direction={"left"}
                >
                    <BotaoAbrirMenu />
                    {/* Quando se utiliza ! server para dizer que a classe é importante e agrega valor e sobreposição em cima da estilização do ui que vem como padrão o exemplo está abaixo nessas duas estilizações w-screen! max-w-[400px]!*/}
                    <DrawerContent className="overflow-y-auto text-white w-screen! max-w-[400px]! bg-campo font-secondary  border-none">
                        <div className="flex bg-back h-13 justify-between items-center pl-4">
                            <span className="text-brand uppercase font-primary font-semibold">MyPizzaGood</span>
                            <div>
                                <DrawerClose asChild>
                                    <button type="button" aria-label="Fechar menu">
                                        <div className="flex pr-2">
                                            <X className="text-brand w-6 h-6" />
                                        </div>
                                    </button>
                                </DrawerClose>
                            </div>
                        </div>
                        <div className=" justify-center flex flex-col items-center">
                            <DrawerHeader>
                                <div className="flex items-center w-full justify-center gap-3 pr-1 h-20 ">
                                    <div className="flex bg-brand w-11 h-12 items-center rounded-xl justify-center">
                                        <CircleUserRound className="w-8 h-8 rounded-xl text-white" />
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <DrawerTitle className="text-white font-primary font-semibold mt-2">Bem-Vindo ao MyPizzaGood</DrawerTitle>
                                        <DrawerDescription className="text-muted-foreground text-[13px] w-50">
                                            Prove do melhor e variado gosto para pizzas.
                                        </DrawerDescription>
                                    </div>
                                </div>
                                <div className="flex w-full justify-center mt-5 h-11 pr-2 gap-3">
                                    <DrawerClose asChild>
                                        <Link href="/login" className="text-[#500208] rounded-md font-bold bg-brand px-10 text-[13px] flex items-center">Entrar</Link>
                                    </DrawerClose>
                                    <DrawerClose asChild>
                                        <Link href="/cadastro" className="text-white rounded-md font-bold pl-8 pr-8 text-[13px] items-center bg-botao flex">Criar Conta</Link>
                                    </DrawerClose>
                                </div>
                            </DrawerHeader>
                            <div className="flex flex-col w-80  items-center pl-4 pr-5 mt-3">
                                <DrawerClose asChild>
                                    <Link href="/" className="pl-5 justify-between items-center text-white flex bg-botao rounded-xl w-full h-20">
                                        <div>
                                            <p className="text-brand text-xs font-bold">Início</p>
                                            <span className="text-white font-bold">Home</span>
                                        </div>
                                        <Image
                                            src={What}
                                            alt=""
                                            sizes="80px"
                                            className="w-20 h-20 rounded-r-xl opacity-40" />
                                    </Link>
                                </DrawerClose>
                                <div className="flex mt-3 h-33 w-full  justify-center gap-3">
                                    <DrawerClose asChild>
                                        <Link href="/menu" className="text-white flex px-4 flex-col rounded-2xl justify-center bg-painel">
                                            <PiPizzaBold className="w-6 h-6 text-brand" />
                                            <div className="w-26.5">
                                                <span className="font-bold"> Menu / Cardápio</span>
                                                <p className="uppercase font-bold text-[9px] text-[#BE9E9C]"> Nossas especialidades</p>
                                            </div>
                                        </Link>
                                    </DrawerClose>
                                    <DrawerClose asChild>
                                    <Link href="/monte-sua-pizza" className="text-white flex px-4 flex-col rounded-2xl justify-center border border-yellow-700 bg-yellow-800/20">
                                        <GiKnifeFork className="w-6 h-6 text-yellow-600" />
                                        <div className="w-26">
                                            <span className="font-bold"> Monte sua Pizza</span>
                                            <p className="uppercase text-[9px] text-[#BE9E9C]">crie seu sabor</p>
                                        </div>
                                    </Link>
                                    </DrawerClose>
                                </div>
                            </div>
                            <div className="w-full pl-1 pr-3 mt-14 flex justify-center items-center">
                                <Separator className="flex bg-botao" />
                            </div>
                            <DrawerFooter className="flex mt-4  w-full!">
                                <div className="flex items-center justify-center gap-4">
                                    <div className="bg-white p-2.5 rounded-full">
                                        <FaXTwitter className="text-muted-foreground hover:text-brand w-4 h-4" />
                                    </div>
                                    <div className="bg-white p-2.5 rounded-full">
                                        <FaFacebookF className="text-muted-foreground hover:text-brand w-4 h-4" />
                                    </div>
                                    <div className="bg-white p-2 rounded-full">
                                        <AiOutlineWhatsApp className=" text-muted-foreground hover:text-brand w-5 h-5" />
                                    </div>
                                </div>
                                <div className="flex w-full justify-center items-center">
                                    <DireitosReservados />
                                </div>
                            </DrawerFooter>
                        </div>
                    </DrawerContent>
                </Drawer>
            </div>
        </>
    )
}

"use client"

import { startTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { Camera, ChefHat, CircleUserRound } from "lucide-react"
import { AiOutlineWhatsApp } from "react-icons/ai"
import { FaFacebookF } from "react-icons/fa"
import { FaXTwitter } from "react-icons/fa6"
import { HiOutlineNewspaper } from "react-icons/hi2"
import { IoIosArrowDown } from "react-icons/io"
import { IoExitOutline } from "react-icons/io5"
import { PiPizzaBold } from "react-icons/pi"
import { sair } from "@/app/(auth)/acoes"
import { useTrocarFoto } from "@/components/auth/usar-trocar-foto"
import { useCarrinho } from "@/components/carrinho/usar-carrinho"
import { BotaoAbrirMenu, DireitosReservados, navegacao } from "@/components/header/partes"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { UsuarioLogado } from "@/lib/sessao"
import imagemPadrao from "@/public/image/Imagem.png"

// Menu de quem entrou: conta, foto, pedidos e sair
export default function MenuLogado({ usuario }: { usuario: UsuarioLogado }) {
    const fotoPerfil = usuario.avatarUrl ?? imagemPadrao
    const textoFoto = usuario.avatarUrl ? "Trocar foto" : "Adicionar foto"
    const primeiroNome = usuario.nome.split(" ")[0]
    const { escolherFoto, elementos: elementosFoto } = useTrocarFoto()

    // Quantas pizzas há no carrinho
    const totalPedidos = (useCarrinho() ?? []).reduce((soma, item) => soma + item.quantidade, 0)

    return (
        <>
            {elementosFoto}
            {/* Computador */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild className="focus-within:outline-none cursor-pointer hidden md:flex">
                    <div className=" font-secondary justify-between items-center hover:border border border-transparent flex hover:bg-back w-45 pl-5 space-y-1 rounded-2xl">
                        <div className="min-w-0">
                            <span className="text-muted-foreground font-medium text-xs uppercase">Bem-Vindo,</span>
                            <p className="text-white font-medium text-[13px] truncate">{primeiroNome}</p>
                        </div>
                        <div className="flex shrink-0 select-none gap-2 pr-3 pl-2 items-center">
                            <div className="border rounded-full border-brand">
                                <Image
                                    src={fotoPerfil}
                                    // A foto é privada: o otimizador do Next não tem o login para buscá-la
                                    unoptimized={Boolean(usuario.avatarUrl)}
                                    width={30}
                                    height={30}
                                    className="rounded-full"
                                    alt="Imagem do perfil logado" />
                            </div>
                            <IoIosArrowDown className="w-4 h-4 text-white " />
                        </div>
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="end"
                    sideOffset={12}
                    className="w-64 rounded-2xl bg-back/10 backdrop-blur-2xl border border-red-500 focus:ring-0 focus-visible:ring-offset-0 focus-visible:ring-0 cursor-pointer focus:shadow-none hover:bg-transparent font-secondary p-2 select-none"
                >
                    <DropdownMenuItem asChild className="hover:bg-DarkNeutral hover:border hover:border-white border border-transparent rounded-2xl">
                        <Link href="/minha-conta" className="flex p-4 gap-3 items-center">
                            <CircleUserRound className="h-5 w-5 text-white" />
                            <span className="text-white">Minha Conta</span>
                        </Link>
                    </DropdownMenuItem>
                    {usuario.admin && (
                        <DropdownMenuItem asChild className="hover:bg-DarkNeutral hover:border hover:border-white border border-transparent rounded-2xl">
                            <Link href="/painel" className="flex p-4 gap-3 items-center">
                                <ChefHat className="h-5 w-5 text-white" />
                                <span className="text-white">Painel da pizzaria</span>
                            </Link>
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onSelect={escolherFoto} className="hover:bg-DarkNeutral hover:border hover:border-white border border-transparent rounded-2xl">
                        <div className="flex py-4 gap-3 p-4 items-center">
                            <Camera className="h-5 w-5 text-white" />
                            <p className="text-white">{textoFoto}</p>
                        </div>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="hover:bg-DarkNeutral hover:border hover:border-white border border-transparent rounded-2xl">
                        <Link href="/carrinho" className="flex p-4 gap-3 items-center">
                            <PiPizzaBold className="h-5 w-5 text-white" />
                            <span className="text-white">Pedidos</span>
                            {totalPedidos > 0 && (
                                <span className="ml-auto -my-1 bg-brand py-1 px-2.5 rounded-full font-semibold text-white text-[13px] leading-4">{totalPedidos}</span>
                            )}
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1.5 bg-border/50" />
                    <DropdownMenuItem onSelect={() => startTransition(() => sair())} className="hover:bg-DarkNeutral hover:border hover:border-white border border-transparent rounded-2xl">
                        <div className="flex py-4 gap-3 p-4 items-center">
                            <IoExitOutline className="h-5 w-5 text-white" />
                            <p className="text-white">Sair</p>
                        </div>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            {/* Celular */}
            <div className="md:hidden flex flex-wrap">
                <Drawer
                    direction={"left"}
                >
                    <BotaoAbrirMenu />
                    <DrawerContent className="overflow-y-auto text-white bg-back font-secondary pl-2 border-none">
                        <DrawerHeader>
                            <div className="flex flex-col">
                                <button type="button" aria-label={textoFoto} onClick={escolherFoto} className="relative w-fit rounded-full cursor-pointer">
                                    <Image
                                        src={fotoPerfil}
                                        unoptimized={Boolean(usuario.avatarUrl)}
                                        width={200}
                                        height={200}
                                        className="w-18 border-2 border-brand shadow-[2px_2px_23px_-4px_rgba(255,83,82,1)] rounded-full"
                                        alt="Imagem do perfil logado" />
                                    <span className="absolute -bottom-0.5 -right-0.5 flex size-7 items-center justify-center rounded-full border-3 border-back bg-brand text-DarkNeutral">
                                        <Camera aria-hidden className="size-3.5" />
                                    </span>
                                </button>
                                <DrawerTitle className="text-white font-primary font-semibold mt-2 wrap-anywhere">Olá, {primeiroNome}</DrawerTitle>
                            </div>
                            <DrawerDescription className="text-brand text-[13px]">
                                Perfil
                            </DrawerDescription>
                        </DrawerHeader>
                        <div className="flex flex-col ">
                            <div className="relative w-47 hover:bg-brand rounded-xl group mr-10 font-black">
                                <DrawerClose asChild>
                                    <Link href="/minha-conta" className="flex group-hover:text-white items-center px-1 py-3 ml-4 text-muted-foreground gap-2">
                                        <CircleUserRound className="w-5 h-5" />
                                        Minha Conta
                                    </Link>
                                </DrawerClose>
                            </div>
                            {usuario.admin && (
                                <div className="hover:bg-brand rounded-xl group mr-10 font-black w-47">
                                    <DrawerClose asChild>
                                        <Link href="/painel" className="flex group-hover:text-white items-center px-1 py-3 ml-4 text-muted-foreground gap-2">
                                            <ChefHat className="w-5 h-5" />
                                            Painel da pizzaria
                                        </Link>
                                    </DrawerClose>
                                </div>
                            )}
                            {navegacao.map(({ nome, link, Icone }) => (
                                <div key={link} className="hover:bg-brand rounded-xl group mr-10 font-black w-47">
                                    <DrawerClose asChild>
                                        <Link href={link} className="flex group-hover:text-white items-center px-1 py-3 ml-4 text-muted-foreground gap-2">
                                            <Icone size={20} />
                                            {nome}
                                        </Link>
                                    </DrawerClose>
                                </div>
                            ))}
                            <div className="relative w-47 hover:bg-brand rounded-xl group mr-10 font-black">
                                <DrawerClose asChild>
                                    <Link href="/carrinho" className="flex group-hover:text-white items-center px-1 py-3 ml-4 text-muted-foreground gap-2">
                                        <HiOutlineNewspaper className="w-5 h-5" />
                                        Meus Pedidos
                                        {totalPedidos > 0 && (
                                            <span className="flex absolute select-none right-1.5 top-1 font-semibold bg-brand py-1 px-2.5 rounded-full text-white text-[13px]">{totalPedidos}</span>
                                        )}
                                    </Link>
                                </DrawerClose>
                            </div>
                        </div>
                        <DrawerFooter>
                            <div className="flex items-center  gap-4">
                                <FaXTwitter className="text-muted-foreground hover:text-brand w-4 h-4" />
                                <FaFacebookF className="text-muted-foreground hover:text-brand w-4 h-4" />
                                <AiOutlineWhatsApp className=" text-muted-foreground hover:text-brand w-5 h-5" />
                            </div>
                            <div className="flex flex-col w-full">
                                    <DrawerClose asChild>
                                        <button type="button" onClick={() => startTransition(() => sair())} className="mt-2 flex gap-3 items-center group w-fit cursor-pointer">
                                            <IoExitOutline className="h-5 w-5 group-hover:text-brand text-white" />
                                            <span className="uppercase group-hover:text-brand text-[13px]">Sair</span>
                                        </button>
                                    </DrawerClose>
                                    <DireitosReservados />
                            </div>
                        </DrawerFooter>
                    </DrawerContent>
                </Drawer>
            </div>
        </>
    )
}

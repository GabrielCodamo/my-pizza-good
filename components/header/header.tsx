"use client"

import { Button } from "@/components/ui/button";
import { Camera, CircleUserRound, UserPlus, LogIn } from "lucide-react";
import { IoExitOutline } from "react-icons/io5";
import { IoIosArrowDown } from "react-icons/io";
import { PiPizzaBold } from "react-icons/pi";
import { GiKnifeFork } from "react-icons/gi";
import { IoHomeOutline } from "react-icons/io5";
import { TiThMenuOutline } from "react-icons/ti";
import { HiOutlineNewspaper } from "react-icons/hi2";
import { FaXTwitter } from "react-icons/fa6";
import { AiOutlineWhatsApp } from "react-icons/ai";
import { FaFacebookF } from "react-icons/fa";
import { X } from 'lucide-react';

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import imageLogado from "@/public/image/Imagem.png"
import What from "@/public/image/What.png"

import { startTransition, useRef, useState, type ChangeEvent } from "react";
import { sair, trocarFoto } from "@/app/(auth)/acoes";
import { ERRO_FOTO, reduzirFoto, TIPOS_FOTO } from "@/lib/avatar";
import IconeCarrinho from "@/components/carrinho/icone-carrinho";
import type { UsuarioLogado } from "@/lib/sessao";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "../ui/drawer";
import { Separator } from "../ui/separator";

export default function Header({ usuario }: { usuario: UsuarioLogado | null }) {
    const pathname = usePathname()
    const [userMenuOpen, setUserMenuOpen] = useState(false)
    // Vem da sessão: muda sozinho ao entrar, cadastrar ou sair
    const logado = usuario !== null
    const fotoPerfil = usuario?.avatarUrl ?? imageLogado
    const primeiroNome = usuario?.nome.split(" ")[0]

    const inputFoto = useRef<HTMLInputElement>(null)
    const [avisoFoto, setAvisoFoto] = useState("")
    const textoFoto = usuario?.avatarUrl ? "Trocar foto" : "Adicionar foto"

    async function enviarFoto(evento: ChangeEvent<HTMLInputElement>) {
        const arquivo = evento.target.files?.[0]
        evento.target.value = ""
        if (!arquivo) return
        setAvisoFoto("Salvando foto...")
        let foto: Blob
        try {
            foto = await reduzirFoto(arquivo)
        } catch {
            return setAvisoFoto(ERRO_FOTO)
        }
        const form = new FormData()
        form.set("avatar", foto, "avatar.jpg")
        startTransition(async () => {
            const erro = await trocarFoto(form).catch(() => "Não deu para salvar a foto. Tente de novo.")
            setAvisoFoto(erro ?? "")
        })
    }


    const navBar = [

        {
            name: "Home",
            link: "/",
            icon: IoHomeOutline
        },
        {
            name: "Menu",
            link: "/menu",
            icon: PiPizzaBold
        },
        {
            name: "Monte Sua Pizza",
            link: "/monte-sua-pizza",
            icon: GiKnifeFork
        }
    ]


    const itemAtivo = navBar.find((item) => item.link === pathname)?.name

    return (
        <div className="flex min-h-full  font-secondary">
            <input ref={inputFoto} type="file" accept={TIPOS_FOTO} onChange={enviarFoto} hidden />
            {avisoFoto && (
                <button type="button" role="status" onClick={() => setAvisoFoto("")}
                    className="fixed top-20 right-4 z-60 max-w-[calc(100vw-2rem)] rounded-xl border border-brand bg-back px-4 py-3 text-left text-sm text-white cursor-pointer">
                    {avisoFoto}
                </button>
            )}
            <div className={`bg-[#0E0E0E] pr-2 md:pr-1 w-full justify-between flex border border-[#0E0E0E]
            ${!logado ? "md:pr-4 py-4" : "py-3 "}
            `
            }>
                <div className="text-brand pl-6 text-lg font-primary font-bold flex justify-center  items-center">
                    MyPizzaGood
                </div>
                <div className={`justify-center items-center hidden md:flex
                ${!logado && "pr-24"}
                        `
                }>
                    {
                        navBar.map((item, index) => (
                            <div key={index} className="flex ">
                                <Button
                                    asChild
                                    className={`flex cursor-pointer font-secondary [a]:hover:bg-primary ${item.name === itemAtivo
                                        ? "underline underline-offset-8 text-brand"
                                        : "text-[#616165]"}`}>
                                    <Link href={item.link} aria-current={item.name === itemAtivo ? "page" : undefined}>
                                        {item.name}
                                    </Link>
                                </Button>
                            </div>
                        ))
                    }
                </div>
                <div className="flex items-center gap-1">
                <IconeCarrinho />
                {/* Quando for para efetuar o login ou cadastro */}
                <div className={`${!logado ? "hidden md:flex bg-[#0E0E0E] justify-center items-center"
                    : "hidden"}`}>
                    {/* User Dropdown */}
                    < DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen} >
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
                    </DropdownMenu >
                </div >
                <div className={`${!logado ? "flex md:hidden bg-[#0E0E0E] justify-center items-center"
                    : "hidden"}`}>
                    <Drawer
                        direction={"left"}
                    >
                        <DrawerTrigger asChild>
                            <button type="button" aria-label="Abrir menu">
                                <div className="bg-brand/85 p-1 rounded-xl border-3">
                                    <TiThMenuOutline className="text-white" />
                                </div>
                            </button>
                        </DrawerTrigger>
                        {/* Quando se utiliza ! server para dizer que a classe é importante e agrega valor e sobreposição em cima da estilização do ui que vem como padrão o exemplo está abaixo nessas duas estilizações w-screen! max-w-[400px]!*/}
                        <DrawerContent className="text-white w-screen! max-w-[400px]! bg-[#1B1A1A] font-secondary  border-none">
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
                                            <Link href="/cadastro" className="text-white rounded-md font-bold pl-8 pr-8 text-[13px] items-center bg-[#353534] flex">Criar Conta</Link>
                                        </DrawerClose>
                                    </div>
                                </DrawerHeader>
                                <div className="flex flex-col w-80  items-center pl-4 pr-5 mt-3">
                                    <DrawerClose asChild>
                                        <Link href="/" className="pl-5 justify-between items-center text-white flex bg-[#353534] rounded-xl w-full h-20">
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
                                            <Link href="/menu" className="text-white flex px-4 flex-col rounded-2xl justify-center bg-[#272626]">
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
                                    <Separator className="flex bg-[#353534]" />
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
                                        <span className="text-[9px] text-muted-foreground mt-3">© {new Date().getFullYear()} MYPIZZAGOOD. TODOS OS DIREITOS RESERVADOS.</span>
                                    </div>
                                </DrawerFooter>
                            </div>
                        </DrawerContent>
                    </Drawer>
                </div>
                {/* Quando está logado */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild className={`${logado ? "focus-within:outline-none cursor-pointer hidden md:flex" : "hidden"}`}>
                        <div className=" font-secondary justify-between items-center hover:border border border-transparent flex hover:bg-back w-45 pl-5 space-y-1 rounded-2xl">
                            <div className="min-w-0">
                                <span className="text-muted-foreground font-medium text-xs uppercase">Bem-Vindo,</span>
                                <p className="text-white font-medium text-[13px] truncate">{primeiroNome}</p>
                            </div>
                            <div className="flex select-none gap-2 pr-3 items-center">
                                <div className="border rounded-full border-brand">
                                    <Image
                                        src={fotoPerfil}
                                        // A foto é privada: o otimizador do Next não tem o login para buscá-la
                                        unoptimized={Boolean(usuario?.avatarUrl)}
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
                        <DropdownMenuItem className="hover:bg-DarkNeutral hover:border hover:border-white border border-transparent rounded-2xl">
                            <div className="flex py-4 gap-3 p-4 items-center">
                                <CircleUserRound className="h-5 w-5 text-white" />
                                <p className="text-white">Minha Conta</p>
                            </div>
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => inputFoto.current?.click()} className="hover:bg-DarkNeutral hover:border hover:border-white border border-transparent rounded-2xl">
                            <div className="flex py-4 gap-3 p-4 items-center">
                                <Camera className="h-5 w-5 text-white" />
                                <p className="text-white">{textoFoto}</p>
                            </div>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-DarkNeutral hover:border hover:border-white border border-transparent rounded-2xl">
                            <div className="flex relative py-4 gap-3 p-4 justify-between items-center">
                                <div className="flex gap-3 items-center">
                                    <PiPizzaBold className="h-5 w-5 text-white" />
                                    <p className="text-white">Pedidos</p>
                                </div>
                                <div className="flex absolute select-none items-end justify-end right-1.5 top-1 font-semibold bg-brand py-1 px-2.5 rounded-full">
                                    <span className="text-white text-[13px]">7</span>
                                </div>
                            </div>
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
                <div className={`${logado ? "md:hidden flex  flex-wrap" : "hidden"}`}>
                    <Drawer
                        direction={"left"}
                    >
                        <DrawerTrigger asChild>
                            <button type="button" aria-label="Abrir menu">
                                <div className="bg-brand/85 p-1 rounded-xl border-3">
                                    <TiThMenuOutline className="text-white" />
                                </div>
                            </button>
                        </DrawerTrigger>
                        {/* className="data-[vaul-drawer-direction=bottom]:max-h-[50vh] data-[vaul-drawer-direction=top]:max-h-[50vh]" */}
                        <DrawerContent className="text-white bg-back font-secondary pl-2 border-none">
                            <DrawerHeader>
                                <div className="flex flex-col">
                                    <button type="button" aria-label={textoFoto} onClick={() => inputFoto.current?.click()} className="relative w-fit rounded-full cursor-pointer">
                                        <Image
                                            src={fotoPerfil}
                                            unoptimized={Boolean(usuario?.avatarUrl)}
                                            width={200}
                                            height={200}
                                            className="w-18 border-2 border-brand shadow-[2px_2px_23px_-4px_rgba(255,83,82,1)] rounded-full"
                                            alt="Imagem do perfil logado" />
                                        <span className="absolute -bottom-0.5 -right-0.5 flex size-7 items-center justify-center rounded-full border-3 border-back bg-brand text-DarkNeutral">
                                            <Camera aria-hidden className="size-3.5" />
                                        </span>
                                    </button>
                                    <DrawerTitle className="text-white font-primary font-semibold mt-2">Olá, {primeiroNome}</DrawerTitle>
                                </div>
                                <DrawerDescription className="text-brand text-[13px]">
                                    Perfil
                                </DrawerDescription>
                            </DrawerHeader>
                            <div className="flex flex-col ">
                                <div className="relative w-47 hover:bg-brand rounded-xl group mr-10 font-black">
                                    <Link href='/' passHref>
                                        <button className="flex group-hover:text-white items-center px-1 py-3 ml-4 text-muted-foreground gap-2">
                                            <CircleUserRound className="w-5 h-5" />
                                            Minha Conta
                                        </button>
                                    </Link>
                                </div>
                                {
                                    navBar.map((item, index) => {
                                        // ESSA É A CHAVE: Atribuir a uma variável que começa com Maiúscula
                                        const Icon = item.icon;
                                        return (
                                            <div key={index} className="hover:bg-brand rounded-xl group mr-10 font-black w-47">
                                                <DrawerClose asChild>
                                                    <Link href={item.link} className="flex group-hover:text-white items-center px-1 py-3 ml-4 text-muted-foreground gap-2">
                                                        <Icon size={20} />
                                                        {item.name}
                                                    </Link>
                                                </DrawerClose>
                                            </div>
                                        )
                                    })
                                }
                                <div className="relative w-47 hover:bg-brand rounded-xl group mr-10 font-black">
                                    <Link href='' passHref>
                                        <button className="flex group-hover:text-white items-center px-1 py-3 ml-4 text-muted-foreground gap-2">
                                            <HiOutlineNewspaper className="w-5 h-5" />
                                            Meus Pedidos
                                        </button>
                                        <div className="flex absolute select-none right-1.5 top-1 font-semibold bg-brand py-1 px-2.5 rounded-full">
                                            <span className="text-white text-[13px]">7</span>
                                        </div>
                                    </Link>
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
                                        <span className="text-[9px] text-muted-foreground mt-3">© {new Date().getFullYear()} MYPIZZAGOOD. TODOS OS DIREITOS RESERVADOS.</span>
                                </div>
                            </DrawerFooter>
                        </DrawerContent>
                    </Drawer>
                </div>
                </div>
            </div >
        </div >
    )
}

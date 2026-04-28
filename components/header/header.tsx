"use client"

import { Button } from "@/components/ui/button";
import { ShoppingCart, CircleUserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function Header() {
    const [modifyNav, setModifyNav] = useState("Home")

    const navBar = [
        {
            name: "Home",
            link: "/"
        },
        {
            name: "Menu",
            link: "/menu"
        },
        {
            name: "Monte Sua Pizza",
            link: "/"
        }
    ]

    return (
        <div className="flex px-10 p-4 bg-[#0E0E0E] w-full justify-between">
            <div className="text-brand text-lg font-primary font-bold flex justify-center  items-center">
                MyPizzaGood
            </div>
            <div className="flex justify-center items-center">
                {
                    navBar.map((item, index) => (
                        <div key={index} className="flex ">
                            <Link href={item.link} passHref>
                                <Button
                                    onClick={() => setModifyNav(item.name)}
                                    className={`${item.name === modifyNav ? "flex underline underline-offset-8 text-brand px-5 cursor-pointer font-secondary"
                                        : "flex text-[#616165] px-5 cursor-pointer font-secondary"
                                        }`}>
                                    {item.name}
                                </Button>
                            </Link>
                        </div>
                    ))
                }
            </div>

            <div className="flex gap-8 px-4 ">
                <div className="flex items-center justify-center ">
                    <button className="cursor-pointer">
                        <ShoppingCart size={20} className="text-brand " />
                    </button>
                </div>
                <div className="items-center justify-center flex">
                    <button className="cursor-pointer">
                        <CircleUserRound size={20} className="text-brand" />
                    </button>
                </div>
            </div>

        </div>
    )
}
import { FaXTwitter } from "react-icons/fa6";
import { AiOutlineWhatsApp } from "react-icons/ai";
import { FaFacebookF } from "react-icons/fa";

export default function Footer() {
    return (
        <div className="bg-[#0E0E0E] p-8 w-full flex flex-col sm:flex-row border-[#0E0E0E] ">
            <div className="sm:w-[35%] flex flex-col items-center sm:items-start justify-center">
                <span className="text-brand font-primary italic">MyPizzaGood</span>
                <p className="text-[#71717A] hidden lg:text-[13.5px] text-xs font-secondary sm:text-md sm:flex">A verdadeira experiência da pizza artesanal, direto do nosso forno a lenha para a sua mesa. A MyPizzaGood Agradece por nos escolher com sua prefência.</p>
            </div>
            <div className="flex flex-col justify-center sm:hidden items-center">
                <div className="flex justify-center items-center p-4 gap-5">
                    <FaXTwitter className="text-white w-4 h-4" />
                    <FaFacebookF className="text-white w-4 h-4" />
                    <AiOutlineWhatsApp className="text-white w-5 h-5" />
                </div>
                <div className="flex gap-2">
                    <p className="text-xs text-[#6F6E6E] font-semibold uppercase">Privacy</p>
                    <p className="text-xs text-[#6F6E6E] font-semibold uppercase">Terms</p>
                </div>
            </div>
            <div className="text-[#71717A] hidden sm:flex pl-8 sm:pt-0 sm:w-[40%] flex-col justify-center font-secondary lg:text-[13.5px] text-xs">
                <p className="py-0.5">Instagram</p>
                <p className="py-0.5">Facebook</p>
                <p className="py-0.5">Twitter</p>
                <p className="py-0.5">Privacy policy</p>
            </div>
            <div className="text-[#71717A] pt-4 lg:text-[13.5px] text-xs font-secondary sm:text-md md:w-[30%] lg:w-[25%] pb-2 md:pb-0 items-end  justify-center flex">
                <span className="md:w-full sm:w-26  flex justify-end "> © {new Date().getFullYear()} Pizzaria. All rights reserved. </span>
            </div>
        </div>
    )
}
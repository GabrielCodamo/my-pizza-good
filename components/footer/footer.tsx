export default function Footer() {
    return (
        <div className="bg-[#0E0E0E] p-8 w-full flex border-[#0E0E0E] ">
            <div className="w-[35%] flex flex-col justify-center">
                <span className="text-brand font-primary italic">MyPizzaGood</span>
                <p className="text-[#71717A]">A verdadeira experiência da pizza artesanal, direto do nosso forno a lenha para a sua mesa. The Midnight Hearth Experience.</p>
            </div>
            <div className="text-[#71717A] w-[45%] flex flex-col justify-center ">
                <p>Instagram</p>
                <p>Facebook</p>
                <p>Twitter</p>
                <p>Privacy policy</p>
            </div>
            <div className="text-[#71717A] w-[20%] items-end flex">
                <span> © {new Date().getFullYear()} Pizzaria. All rights reserved. </span>
            </div>
        </div>
    )
}
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import EnderecoForm from "@/components/conta/endereco-form"
import { buscarEndereco } from "@/lib/conta"
import { buscarUsuarioLogado } from "@/lib/sessao"

export const metadata: Metadata = { title: "Endereço | MyPizzaGood" }

export default async function EnderecoPage() {
  const usuario = (await buscarUsuarioLogado()) ?? redirect("/login")
  const endereco = await buscarEndereco(usuario.id)

  return (
    <>
      <h1 className="font-primary text-3xl font-black text-white sm:text-4xl">Endereço de entrega</h1>
      <section className="rounded-2xl bg-painel p-5 sm:p-7">
        <EnderecoForm endereco={endereco ?? {}} />
      </section>
    </>
  )
}

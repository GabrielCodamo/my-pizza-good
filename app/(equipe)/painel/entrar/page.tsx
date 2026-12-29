import { redirect } from "next/navigation"
import LoginForm from "@/components/auth/login-form"
import { buscarUsuarioLogado } from "@/lib/sessao"

export default async function EntrarNaEquipePage() {
  if (await buscarUsuarioLogado()) redirect("/painel")

  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center bg-[#161616] px-5 py-10">
      <LoginForm area="equipe" />
    </main>
  )
}

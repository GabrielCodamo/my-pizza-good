import { redirect } from "next/navigation"
import { buscarUsuarioLogado } from "@/lib/sessao"

// Login e cadastro: sem cabeçalho e rodapé, e só para quem ainda não entrou
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await buscarUsuarioLogado()) redirect("/")
  return children
}

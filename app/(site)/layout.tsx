import AvisoCarrinho from "@/components/carrinho/aviso-carrinho"
import { LogadoProvider } from "@/components/carrinho/usar-adicionar"
import Footer from "@/components/footer/footer"
import Header from "@/components/header/header"
import { buscarUsuarioLogado } from "@/lib/sessao"

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const usuario = await buscarUsuarioLogado()

  return (
    <>
      <Header usuario={usuario} />
      <LogadoProvider logado={usuario !== null}>{children}</LogadoProvider>
      <Footer />
      <AvisoCarrinho />
    </>
  )
}

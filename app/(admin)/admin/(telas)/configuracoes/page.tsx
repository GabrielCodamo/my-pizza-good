import type { Metadata } from "next"
import AjustesLoja from "@/components/admin/ajustes-loja"
import ContasEquipe from "@/components/admin/contas-equipe"
import { Titulo } from "@/components/admin/partes"
import { buscarContasDaEquipe } from "@/lib/admin"
import { buscarConfiguracao } from "@/lib/configuracao"
import { lojaAberta } from "@/lib/loja"
import { exigirAcesso } from "@/lib/sessao"
import { getStripe } from "@/lib/stripe"

export const metadata: Metadata = { title: "Configurações | Admin MyPizzaGood" }

export default async function ConfiguracoesPage() {
  await exigirAcesso("admin")
  const [configuracao, contas] = await Promise.all([buscarConfiguracao(), buscarContasDaEquipe()])

  return (
    <>
      <Titulo titulo="Configurações" texto="Os ajustes valem para os próximos pedidos." />
      <div className="mt-7 grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <AjustesLoja configuracao={configuracao} aberta={lojaAberta(configuracao)} temStripe={getStripe() !== null} />
        <ContasEquipe contas={contas} />
      </div>
    </>
  )
}

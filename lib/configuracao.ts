import { horariosPadrao, horariosValidos, type Configuracao } from "@/lib/loja"
import { getPrisma } from "@/lib/prisma"

// Enquanto o admin não salvar nada, valem os ajustes de sempre
export async function buscarConfiguracao(): Promise<Configuracao> {
  const salva = await getPrisma().configuracao.findUnique({
    where: { id: 1 },
    select: { taxaEntregaCentavos: true, formasPagamento: true, pausada: true, usarHorario: true, horarios: true },
  })
  if (!salva) {
    return { taxaEntregaCentavos: 1000, formasPagamento: ["PIX", "CARTAO", "DINHEIRO"], pausada: false, usarHorario: false, horarios: horariosPadrao() }
  }
  return { ...salva, horarios: horariosValidos(salva.horarios) ? salva.horarios : horariosPadrao() }
}

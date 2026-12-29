import type { FormaPagamento } from "@/lib/generated/prisma/enums"

// Ajustes da loja. Sem acesso ao banco: usado também nas telas

export type Horario = { aberto: boolean; abre: string; fecha: string }
export type Configuracao = {
  taxaEntregaCentavos: number
  formasPagamento: FormaPagamento[]
  /** true = não aceita pedidos até alguém religar */
  pausada: boolean
  /** false = aceita pedidos a qualquer hora */
  usarHorario: boolean
  /** Um por dia, começando no domingo */
  horarios: Horario[]
}

export const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"]
export const FORMAS_PAGAMENTO: { forma: FormaPagamento; nome: string }[] = [
  { forma: "PIX", nome: "PIX" },
  { forma: "CARTAO", nome: "Cartão" },
  { forma: "DINHEIRO", nome: "Dinheiro" },
]
export const MAX_TAXA_CENTAVOS = 10_000

export const horariosPadrao = (): Horario[] => DIAS.map(() => ({ aberto: true, abre: "18:00", fecha: "23:00" }))

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/

export function horarioValido(valor: unknown): valor is Horario {
  if (typeof valor !== "object" || valor === null) return false
  const { aberto, abre, fecha } = valor as Record<string, unknown>
  return typeof aberto === "boolean" && typeof abre === "string" && typeof fecha === "string" && HORA.test(abre) && HORA.test(fecha) && abre !== fecha
}

export const horariosValidos = (valor: unknown): valor is Horario[] => Array.isArray(valor) && valor.length === 7 && valor.every(horarioValido)

const UTC_MENOS_3 = 3 * 60 * 60 * 1000

// Se fecha "antes" de abrir (18:00 às 02:00), o horário passa da meia-noite
export function lojaAberta({ pausada, usarHorario, horarios }: Configuracao, agora = new Date()) {
  if (pausada) return false
  if (!usarHorario) return true

  const brasilia = new Date(agora.getTime() - UTC_MENOS_3)
  const hora = brasilia.toISOString().slice(11, 16)
  const hoje = horarios[brasilia.getUTCDay()]
  const ontem = horarios[(brasilia.getUTCDay() + 6) % 7]
  const passaDaMeiaNoite = (horario: Horario) => horario.fecha < horario.abre

  if (ontem.aberto && passaDaMeiaNoite(ontem) && hora < ontem.fecha) return true
  return hoje.aberto && hora >= hoje.abre && (passaDaMeiaNoite(hoje) || hora < hoje.fecha)
}

// O que dizer ao cliente quando a loja não está aceitando pedidos
export function avisoDeFechada(configuracao: Configuracao, agora = new Date()) {
  if (lojaAberta(configuracao, agora)) return null
  if (configuracao.pausada) return "A pizzaria não está aceitando pedidos agora. Tente de novo mais tarde."
  const { aberto, abre, fecha } = configuracao.horarios[new Date(agora.getTime() - UTC_MENOS_3).getUTCDay()]
  return `A pizzaria está fechada agora. ${aberto ? `Hoje atendemos das ${abre} às ${fecha}.` : "Hoje não abrimos."}`
}

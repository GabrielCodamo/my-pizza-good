"use client"

import { useRouter } from "next/navigation"
import { useState, type ReactNode } from "react"
import { ArrowRight, Check } from "lucide-react"
import { adicionar } from "@/components/carrinho/usar-carrinho"
import SaborCard from "@/components/montagem/sabor-card"
import FotoPizza from "@/components/pizza/foto-pizza"
import { calcularMontagem, MAX_SABORES, type Catalogo, type Montagem } from "@/lib/carrinho"
import { formatarPreco, type Categoria } from "@/lib/pizza"

const filtros: { label: string; categoria?: Categoria }[] = [
  { label: "Todos" },
  { label: "Salgados", categoria: "SALGADA" },
  { label: "Doces", categoria: "DOCE" },
  { label: "Veganos", categoria: "VEGANA" },
]

function Etapa({ numero, titulo, ajuda, children }: { numero: number; titulo: string; ajuda?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`etapa-${numero}`} className="mt-12">
      <div className="mb-5 flex items-center gap-3">
        <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand">{numero}</span>
        <h2 id={`etapa-${numero}`} className="font-primary font-bold text-xl sm:text-2xl text-white">{titulo}</h2>
        {ajuda && <span className="ml-auto rounded-full bg-[#2A2A2A] px-3 py-1 text-[11px] text-[#E5CFCD]">{ajuda}</span>}
      </div>
      {children}
    </section>
  )
}

function Linha({ rotulo, valor, preco }: { rotulo: string; valor?: string; preco?: number }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold uppercase text-[#FFB3AF]">{rotulo}</dt>
        <dd className={`mt-0.5 text-sm ${valor ? "text-white" : "italic text-[#8A8A8A]"}`}>{valor ?? "Escolha um sabor..."}</dd>
      </div>
      <span className="shrink-0 text-sm text-white">{preco ? formatarPreco(preco) : "--"}</span>
    </div>
  )
}

const contorno = (ativo: boolean) => (ativo ? "bg-[#2A2A2A] ring-brand" : "bg-[#1F1F1F] ring-transparent hover:ring-white/20")
const pilula = (ativo: boolean) => (ativo ? "bg-brand text-DarkNeutral ring-brand" : "bg-[#1F1F1F] text-white ring-white/10 hover:ring-white/30")

export default function Montador({ catalogo }: { catalogo: Catalogo }) {
  const router = useRouter()
  const { pizzas, tamanhos, opcoes } = catalogo
  const massas = opcoes.filter(({ grupo }) => grupo === "MASSA")
  const recheios = opcoes.filter(({ grupo }) => grupo === "RECHEIO")
  const finalizacoes = opcoes.filter(({ grupo }) => grupo === "FINALIZACAO")

  const [tamanho, setTamanho] = useState((tamanhos.find((item) => item.tamanho === "M") ?? tamanhos[0])?.tamanho)
  const [massaId, setMassaId] = useState(massas[0]?.id)
  const [recheioId, setRecheioId] = useState(recheios[0]?.id)
  const [finalizacaoId, setFinalizacaoId] = useState<number | null>(null)
  const [sabores, setSabores] = useState<number[]>([])
  const [filtro, setFiltro] = useState(filtros[0])

  if (!tamanho || massaId === undefined) {
    return <p className="py-16 text-center text-[#A3A3A3]">A montagem de pizzas não está disponível no momento.</p>
  }

  const comRecheio = Boolean(massas.find(({ id }) => id === massaId)?.aceitaRecheio)
  const montagem: Montagem = { tamanho, massaId, recheioId: comRecheio ? recheioId ?? null : null, finalizacaoId, sabores }
  const resumo = calcularMontagem(montagem, catalogo)
  const visiveis = pizzas.filter(({ categoria }) => !filtro.categoria || categoria === filtro.categoria)

  // Com os dois sabores escolhidos, um novo entra no lugar do segundo
  function alternarSabor(id: number) {
    setSabores((atuais) => (atuais.includes(id) ? atuais.filter((sabor) => sabor !== id) : [...atuais.slice(0, MAX_SABORES - 1), id]))
  }

  function adicionarAoCarrinho() {
    if (!resumo || sabores.length === 0) return
    adicionar({ tipo: "montada", ...montagem }, "Sua pizza")
    router.push("/carrinho")
  }

  return (
    <div className="grid items-start gap-10 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        <h1 className="font-primary font-black text-3xl sm:text-5xl text-white">Monte sua pizza</h1>
        <p className="mt-2 text-sm sm:text-base text-[#E5CFCD]">Do tamanho à borda, cada detalhe do seu jeito.</p>

        <Etapa numero={1} titulo="Tamanho">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {tamanhos.map((item) => (
              <button key={item.tamanho} type="button" aria-pressed={item.tamanho === tamanho} onClick={() => setTamanho(item.tamanho)}
                className={`flex flex-col items-center gap-2 rounded-lg px-3 py-5 ring-1 cursor-pointer transition ${contorno(item.tamanho === tamanho)}`}>
                <span className="font-primary font-bold text-2xl text-white">{item.tamanho}</span>
                <span className="text-xs uppercase text-[#FFB3AF]">{item.fatias} fatias</span>
                <span className="font-bold text-[#FABD00]">{formatarPreco(item.precoCentavos)}</span>
              </button>
            ))}
          </div>
        </Etapa>

        <Etapa numero={2} titulo="Massa e borda">
          <div className="flex flex-wrap gap-3">
            {massas.map((massa) => (
              <button key={massa.id} type="button" aria-pressed={massa.id === massaId} onClick={() => setMassaId(massa.id)}
                className={`flex items-center gap-2.5 rounded-full px-6 py-3 text-left ring-1 cursor-pointer transition ${pilula(massa.id === massaId)}`}>
                <span>
                  <span className="block text-sm font-bold">{massa.nome}</span>
                  {massa.descricao && <span className="block text-[11px] opacity-80">{massa.descricao}</span>}
                </span>
                {massa.precoCentavos > 0 && <span className="rounded-full bg-[#FABD00] px-2 py-0.5 text-[11px] font-bold text-black">+{formatarPreco(massa.precoCentavos)}</span>}
              </button>
            ))}
          </div>
          {comRecheio && (
            <div className="mt-4 rounded-lg bg-[#1A1A1A] p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-[#E5CFCD]">Escolha o recheio da borda</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {recheios.map((recheio) => (
                  <button key={recheio.id} type="button" aria-pressed={recheio.id === recheioId} onClick={() => setRecheioId(recheio.id)}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold ring-1 cursor-pointer transition ${pilula(recheio.id === recheioId)}`}>
                    {recheio.nome}{recheio.precoCentavos > 0 && ` +${formatarPreco(recheio.precoCentavos)}`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Etapa>

        <Etapa numero={3} titulo="Sabores" ajuda={`Até ${MAX_SABORES} sabores`}>
          <div className="mb-5 flex flex-wrap gap-2">
            {filtros.map((item) => (
              <button key={item.label} type="button" aria-pressed={item === filtro} onClick={() => setFiltro(item)}
                className={`rounded-full px-4 py-2 text-xs font-semibold ring-1 cursor-pointer transition ${pilula(item === filtro)}`}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 gap-4">
            {visiveis.map((pizza) => (
              <SaborCard key={pizza.id} pizza={pizza} posicao={sabores.indexOf(pizza.id)} total={sabores.length} aoEscolher={() => alternarSabor(pizza.id)} />
            ))}
            {visiveis.length === 0 && <p className="col-span-full py-10 text-center text-[#A3A3A3]">Nenhum sabor nesta categoria no momento.</p>}
          </div>
        </Etapa>

        <Etapa numero={4} titulo="Finalização da borda">
          <div className="flex flex-col gap-3">
            {[{ id: null, nome: "Sem finalização (padrão)", descricao: null, precoCentavos: 0 }, ...finalizacoes].map((opcao) => (
              <button key={opcao.id ?? "sem"} type="button" aria-pressed={opcao.id === finalizacaoId} onClick={() => setFinalizacaoId(opcao.id)}
                className={`flex items-center justify-between gap-4 rounded-lg px-5 py-4 text-left ring-1 cursor-pointer transition ${contorno(opcao.id === finalizacaoId)}`}>
                <span>
                  <span className="block text-sm font-semibold text-white">{opcao.nome}</span>
                  {opcao.descricao && <span className="mt-0.5 block text-xs text-[#A3A3A3]">{opcao.descricao}</span>}
                  {opcao.precoCentavos > 0 && <span className="mt-1 block text-xs font-bold text-[#FABD00]">+ {formatarPreco(opcao.precoCentavos)}</span>}
                </span>
                {opcao.id === finalizacaoId && <Check aria-hidden className="size-5 shrink-0 text-brand" />}
              </button>
            ))}
          </div>
        </Etapa>
      </div>

      <aside aria-labelledby="criacao" className="rounded-xl bg-[#2A2A2A] p-6 lg:sticky lg:top-6">
        <h2 id="criacao" className="border-b border-white/10 pb-4 font-primary font-bold text-xl text-white">Sua criação</h2>
        <div className="relative mx-auto mt-5 size-36 overflow-hidden rounded-full border-2 border-dashed border-white/15 bg-[#1F1F1F]">
          {sabores.length > 0
            ? <FotoPizza fotos={resumo?.sabores.map(({ fotoUrl }) => fotoUrl) ?? []} alt="Prévia da sua pizza" sizes="144px" />
            : <span className="flex size-full items-center justify-center px-6 text-center text-xs text-[#8A8A8A]">Escolha um sabor para ver a prévia</span>}
        </div>
        {resumo && (
          <>
            <dl className="mt-6 flex flex-col gap-4">
              <Linha rotulo="Tamanho" valor={`${resumo.tamanho.tamanho} (${resumo.tamanho.fatias} fatias)`} preco={resumo.tamanho.precoCentavos} />
              <Linha rotulo="Massa" valor={resumo.massa.nome} preco={resumo.massa.precoCentavos} />
              {resumo.recheio && <Linha rotulo="Recheio da borda" valor={resumo.recheio.nome} preco={resumo.recheio.precoCentavos} />}
              {Array.from({ length: MAX_SABORES }, (_, indice) => (
                <Linha key={indice} rotulo={`Sabor (${indice + 1}/${MAX_SABORES})`} valor={resumo.sabores[indice]?.nome ?? (indice > 0 ? "Opcional" : undefined)} />
              ))}
              <Linha rotulo="Finalização" valor={resumo.finalizacao?.nome ?? "Sem finalização"} preco={resumo.finalizacao?.precoCentavos} />
            </dl>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5">
              <span className="text-white">Total</span>
              <span className="text-3xl font-extrabold text-[#FABD00]">{formatarPreco(resumo.total)}</span>
            </div>
          </>
        )}
        <button type="button" disabled={!resumo || sabores.length === 0} onClick={adicionarAoCarrinho}
          className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-md bg-brand hover:bg-brand/85 font-primary font-bold text-DarkNeutral cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 transition-colors">
          {sabores.length === 0 ? "Escolha um sabor" : <>Adicionar ao carrinho <ArrowRight aria-hidden className="size-4" /></>}
        </button>
      </aside>
    </div>
  )
}

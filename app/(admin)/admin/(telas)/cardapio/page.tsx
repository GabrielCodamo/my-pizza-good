import type { Metadata } from "next"
import Cardapio from "@/components/admin/cardapio"
import { Numeros } from "@/components/admin/partes"
import { buscarPizzasDoAdmin } from "@/lib/admin"
import { formatarPreco, nomeDaCategoria, tamanhoInicial } from "@/lib/pizza"
import type { Categoria } from "@/lib/pizza"
import { exigirAcesso } from "@/lib/sessao"

export const metadata: Metadata = { title: "Cardápio | Admin MyPizzaGood" }

export default async function CardapioPage({ searchParams }: { searchParams: Promise<{ nova?: string }> }) {
  await exigirAcesso("admin")
  const pizzas = await buscarPizzasDoAdmin()
  const abrirNova = (await searchParams).nova === "1"

  const ativas = pizzas.filter(({ ativo }) => ativo)
  // O tamanho médio de cada pizza, sem promoção
  const precos = ativas.flatMap((pizza) => pizza.tamanhos.find(({ tamanho }) => tamanho === tamanhoInicial(pizza))?.precoCentavos ?? [])
  const media = precos.length ? precos.reduce((soma, preco) => soma + preco, 0) / precos.length : 0
  const porCategoria = (Object.keys(nomeDaCategoria) as Categoria[])
    .map((categoria) => ({ categoria, total: ativas.filter((pizza) => pizza.categoria === categoria).length }))
    .sort((a, b) => b.total - a.total)
  const escondidas = pizzas.length - ativas.length

  return (
    // A chave reabre o formulário quando "Nova pizza" é clicado no menu lateral
    <Cardapio key={String(abrirNova)} pizzas={pizzas} abrirNova={abrirNova}>
      <Numeros itens={[
        { nome: "Pizzas cadastradas", valor: String(pizzas.length), detalhe: `${pizzas.filter(({ ativo, emPromocao }) => ativo && emPromocao).length} em promoção na Home` },
        { nome: "No site", valor: String(ativas.length), detalhe: escondidas === 1 ? "1 escondida" : `${escondidas} escondidas` },
        { nome: "Preço médio", valor: formatarPreco(Math.round(media)), detalhe: "No tamanho M" },
        { nome: "Categoria com mais pizzas", valor: porCategoria[0].total ? nomeDaCategoria[porCategoria[0].categoria] : "Nenhuma", detalhe: `${porCategoria[0].total} no site` },
      ]} />
    </Cardapio>
  )
}

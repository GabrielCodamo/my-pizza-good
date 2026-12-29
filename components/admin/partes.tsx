import type { ReactNode } from "react"
import Link from "next/link"
import { Search } from "lucide-react"

// Partes visuais que se repetem nas telas do admin

export const botaoVermelho = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-5 font-primary text-sm font-bold text-DarkNeutral transition-colors hover:bg-brand/85 cursor-pointer disabled:cursor-wait disabled:opacity-60"
export const botaoCinza = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-botao px-5 text-sm font-bold text-white transition-colors hover:bg-[#404040] cursor-pointer disabled:cursor-wait disabled:opacity-60"
export const entrada = "h-11 w-full min-w-0 rounded-md bg-campo px-3 text-sm text-white outline-none ring-1 ring-white/10 transition-shadow placeholder:text-texto-inativo focus:ring-brand"
export const rotulo = "mb-1.5 block text-[13px] text-texto-suave"

export function Titulo({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-primary text-3xl font-black text-white sm:text-4xl">{titulo}</h1>
        <p className="mt-2 text-sm text-texto-suave">{texto}</p>
      </div>
      {children}
    </div>
  )
}

export function Numeros({ itens }: { itens: { nome: string; valor: string; detalhe: string }[] }) {
  return (
    <dl className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {itens.map(({ nome, valor, detalhe }) => (
        <div key={nome} className="min-w-0 rounded-xl bg-cartao p-3.5 sm:p-5">
          <dt className="text-xs text-texto-suave">{nome}</dt>
          <dd className="mt-2 font-primary text-lg font-black text-white wrap-anywhere sm:text-2xl">{valor}</dd>
          <dd className="mt-1 text-xs text-texto-fraco">{detalhe}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Busca({ valor, dica, manter = {} }: { valor: string; dica: string; manter?: Record<string, string> }) {
  return (
    <form role="search" className="flex w-full gap-2 sm:max-w-sm">
      {Object.entries(manter).map(([nome, texto]) => <input key={nome} type="hidden" name={nome} value={texto} />)}
      <input name="busca" type="search" defaultValue={valor} aria-label={dica} placeholder={dica} maxLength={60} className={entrada} />
      <button type="submit" aria-label="Buscar" className={`${botaoCinza} px-3.5`}><Search aria-hidden className="size-4" /></button>
    </form>
  )
}

type PaginasProps = { atual: number; total: number; porPagina: number; nome: string; link: (pagina: number) => string }

export function Paginas({ atual, total, porPagina, nome, link }: PaginasProps) {
  const ultima = Math.max(1, Math.ceil(total / porPagina))
  if (total === 0) return null
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-texto-suave">
      <p>{(atual - 1) * porPagina + 1} a {Math.min(atual * porPagina, total)} de {total} {nome}</p>
      {ultima > 1 && (
        <nav aria-label="Páginas" className="flex items-center gap-2">
          {atual > 1 && <Link href={link(atual - 1)} className={botaoCinza}>Anterior</Link>}
          <span className="px-1">Página {atual} de {ultima}</span>
          {atual < ultima && <Link href={link(atual + 1)} className={botaoCinza}>Próxima</Link>}
        </nav>
      )}
    </div>
  )
}

export function Vazio({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-cartao px-5 py-10 text-center text-sm text-texto-suave">{children}</p>
}

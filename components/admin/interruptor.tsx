type Props = { ligado: boolean; rotulo: string; aoMudar: () => void; disabled?: boolean }

export default function Interruptor({ ligado, rotulo, aoMudar, disabled }: Props) {
  return (
    <button type="button" role="switch" aria-checked={ligado} aria-label={rotulo} disabled={disabled} onClick={aoMudar}
      className="group flex h-11 w-12 shrink-0 items-center justify-center cursor-pointer disabled:cursor-wait disabled:opacity-60">
      <span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors group-focus-visible:ring-2 group-focus-visible:ring-white ${ligado ? "bg-emerald-400" : "bg-botao"}`}>
        <span className={`size-5 rounded-full bg-white transition-transform ${ligado ? "translate-x-5" : ""}`} />
      </span>
    </button>
  )
}

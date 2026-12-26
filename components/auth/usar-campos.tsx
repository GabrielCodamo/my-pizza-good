"use client"

import { useRef, useState, type ComponentProps } from "react"
import { Search } from "lucide-react"
import { campos, mascaras, soNumeros, type Campo, type DadosCadastro, type ErrosCadastro } from "@/lib/cadastro"

const vazio = Object.fromEntries(campos.map((campo) => [campo, ""])) as DadosCadastro

// Campos com máscara, aviso de erro e busca de CEP, usados no cadastro e na Minha Conta
export function useCampos(inicial: Partial<DadosCadastro>, erros: ErrosCadastro | undefined) {
  const [dados, setDados] = useState<DadosCadastro>({ ...vazio, ...inicial })
  // Campos mexidos depois do último envio: o erro antigo deles some
  const [corrigidos, setCorrigidos] = useState<Partial<Record<Campo, boolean>>>({})
  const [avisoCep, setAvisoCep] = useState("")
  const ultimoCep = useRef(soNumeros(inicial.cep ?? ""))

  function mudar(campo: Campo, texto: string) {
    const valor = mascaras[campo]?.(texto) ?? texto
    setDados((atual) => ({ ...atual, [campo]: valor }))
    setCorrigidos((atual) => ({ ...atual, [campo]: true }))
    if (campo === "cep") buscarCep(valor)
  }

  async function buscarCep(valor: string) {
    const cep = soNumeros(valor)
    if (cep === ultimoCep.current) return
    ultimoCep.current = cep
    if (cep.length !== 8) return setAvisoCep("")

    setAvisoCep("Buscando endereço...")
    let aviso = ""
    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(8000) })
      if (!resposta.ok) throw new Error("ViaCEP indisponível")
      const endereco = await resposta.json()
      if (ultimoCep.current !== cep) return
      if (endereco.erro) aviso = "CEP não encontrado."
      else {
        setDados((atual) => ({
          ...atual,
          rua: endereco.logradouro || atual.rua,
          bairro: endereco.bairro || atual.bairro,
          cidade: endereco.localidade || atual.cidade,
          estado: endereco.uf || atual.estado,
        }))
        setCorrigidos((atual) => ({ ...atual, rua: true, bairro: true, cidade: true, estado: true }))
      }
    } catch {
      if (ultimoCep.current !== cep) return
      ultimoCep.current = "" // permite tentar de novo pela lupa
      aviso = "Não deu para buscar. Preencha o endereço."
    }
    setAvisoCep(aviso)
  }

  function campo(nome: Campo, rotulo: string, largura: string, props: ComponentProps<"input"> = {}) {
    const lupa = nome === "cep" && (
      <button type="button" aria-label="Buscar endereço pelo CEP" onClick={() => buscarCep(dados.cep)}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-texto-suave hover:text-brand cursor-pointer">
        <Search aria-hidden className="size-4" />
      </button>
    )
    const erro = corrigidos[nome] ? undefined : erros?.[nome]
    const aviso = erro ?? (nome === "cep" ? avisoCep : "")
    return (
      <div className={`min-w-0 ${largura}`}>
        <label htmlFor={nome} className="mb-2 block text-[13px] font-medium text-[#F0E4E3]">{rotulo}</label>
        <div className="relative">
          <input id={nome} name={nome} required maxLength={150} value={dados[nome]} onChange={(e) => mudar(nome, e.target.value)}
            aria-invalid={Boolean(erro)} aria-describedby={aviso ? `${nome}-aviso` : undefined}
            className={`h-12 w-full rounded-md bg-campo px-4 text-sm text-white placeholder:text-texto-inativo outline-none ring-1 focus:ring-brand transition-shadow ${erro ? "ring-brand/70" : "ring-transparent"} ${lupa ? "pr-11" : ""}`}
            {...props} />
          {lupa}
        </div>
        {aviso && <p id={`${nome}-aviso`} role={erro ? undefined : "status"} className={`mt-1.5 text-xs ${erro ? "text-brand" : "text-texto-suave"}`}>{aviso}</p>}
      </div>
    )
  }

  return { dados, campo, aoEnviar: () => setCorrigidos({}) }
}

const metade = "col-span-6 sm:col-span-3"

// O pai precisa ser uma grid de 6 colunas
export function CamposEndereco({ campo }: Pick<ReturnType<typeof useCampos>, "campo">) {
  return (
    <>
      {campo("cep", "CEP", metade, { placeholder: "00000-000", inputMode: "numeric", autoComplete: "postal-code" })}
      {campo("rua", "Rua", metade, { placeholder: "Rua Principal", autoComplete: "address-line1" })}
      {campo("numero", "Número", "col-span-2 sm:col-span-1", { placeholder: "123" })}
      {campo("complemento", "Complemento", "col-span-4 sm:col-span-5", { placeholder: "Apto 4B (opcional)", required: false, autoComplete: "address-line2" })}
      {campo("bairro", "Bairro", "col-span-6 sm:col-span-2", { placeholder: "Centro" })}
      {campo("cidade", "Cidade", "col-span-4 sm:col-span-2", { placeholder: "São Paulo", autoComplete: "address-level2" })}
      {campo("estado", "Estado", "col-span-2", { placeholder: "SP", autoComplete: "address-level1" })}
    </>
  )
}

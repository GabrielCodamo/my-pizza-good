"use client"

import Link from "next/link"
import { startTransition, useActionState, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { Search } from "lucide-react"
import { cadastrar } from "@/app/(auth)/acoes"
import AvatarInput from "@/components/auth/avatar-input"
import { campos, mascaras, soNumeros, type Campo, type DadosCadastro } from "@/lib/cadastro"

const vazio = Object.fromEntries(campos.map((campo) => [campo, ""])) as DadosCadastro

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="mt-8 min-w-0">
      <legend className="w-full border-b border-white/5 pb-3 font-primary font-bold text-lg text-white">{titulo}</legend>
      <div className="mt-5 grid grid-cols-6 gap-x-4 sm:gap-x-6 gap-y-5">{children}</div>
    </fieldset>
  )
}

export default function CadastroForm({ pedido }: { pedido: boolean }) {
  const [estado, acao, enviando] = useActionState(cadastrar, {})
  const [dados, setDados] = useState(vazio)
  // Campos mexidos depois do último envio: o erro antigo deles some
  const [corrigidos, setCorrigidos] = useState<Partial<Record<Campo, boolean>>>({})
  const [avisoCep, setAvisoCep] = useState("")
  const ultimoCep = useRef("")
  const avatar = useRef<Blob | null>(null)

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

  function campo(nome: Campo, rotulo: string, largura: string, props: ComponentProps<"input"> = {}, extra?: ReactNode) {
    const erro = corrigidos[nome] ? undefined : estado.erros?.[nome]
    const aviso = erro ?? (nome === "cep" ? avisoCep : "")
    return (
      <div className={`min-w-0 ${largura}`}>
        <label htmlFor={nome} className="mb-2 block text-[13px] font-medium text-[#F0E4E3]">{rotulo}</label>
        <div className="relative">
          <input id={nome} name={nome} required maxLength={150} value={dados[nome]} onChange={(e) => mudar(nome, e.target.value)}
            aria-invalid={Boolean(erro)} aria-describedby={aviso ? `${nome}-aviso` : undefined}
            className={`h-12 w-full rounded-md bg-[#1A1A1A] px-4 text-sm text-white placeholder:text-[#6B6B6B] outline-none ring-1 focus:ring-brand transition-shadow ${erro ? "ring-brand/70" : "ring-transparent"} ${extra ? "pr-11" : ""}`}
            {...props} />
          {extra}
        </div>
        {aviso && <p id={`${nome}-aviso`} role={erro ? undefined : "status"} className={`mt-1.5 text-xs ${erro ? "text-brand" : "text-[#E5CFCD]"}`}>{aviso}</p>}
      </div>
    )
  }

  const metade = "col-span-6 sm:col-span-3"

  return (
    <div className="relative w-full max-w-2xl rounded-xl bg-[#262626] p-5 sm:p-12 font-secondary shadow-2xl shadow-black/50">
      <h1 className="text-center font-primary font-black text-3xl sm:text-[40px] sm:leading-tight text-white">
        Junte-se à <span className="text-brand">MyPizzaGood</span>
      </h1>
      <p className="mt-2 text-center text-sm text-[#E5CFCD]">{pedido ? "Crie sua conta para continuar seu pedido." : "Crie sua conta e peça sua pizza."}</p>

      <form
        // Usado só se a pessoa enviar antes de a página carregar: sem ele, o navegador
        // colocaria senha e CPF no endereço da página
        action={acao}
        onSubmit={(evento) => {
          evento.preventDefault()
          const form = new FormData(evento.currentTarget)
          if (avatar.current) form.set("avatar", avatar.current, "avatar.jpg")
          setCorrigidos({})
          startTransition(() => acao(form))
        }}
      >
        {pedido && <input type="hidden" name="pedido" value="1" />}
        <AvatarInput aoEscolher={(foto) => { avatar.current = foto }} />

        <Secao titulo="Informações pessoais">
          {campo("nome", "Nome completo", metade, { placeholder: "João da Silva", autoComplete: "name" })}
          {campo("email", "E-mail", metade, { type: "email", placeholder: "joao@exemplo.com", autoComplete: "email" })}
          {campo("cpf", "CPF", metade, { placeholder: "000.000.000-00", inputMode: "numeric", autoComplete: "off" })}
          {campo("telefone", "Telefone", metade, { type: "tel", placeholder: "(00) 00000-0000", autoComplete: "tel-national" })}
        </Secao>

        <Secao titulo="Segurança">
          {campo("senha", "Senha", metade, { type: "password", placeholder: "••••••••", minLength: 8, autoComplete: "new-password" })}
          {campo("confirmarSenha", "Confirmar senha", metade, { type: "password", placeholder: "••••••••", autoComplete: "new-password" })}
        </Secao>

        <Secao titulo="Endereço de entrega">
          {campo("cep", "CEP", metade, { placeholder: "00000-000", inputMode: "numeric", autoComplete: "postal-code" },
            <button type="button" aria-label="Buscar endereço pelo CEP" onClick={() => buscarCep(dados.cep)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#E5CFCD] hover:text-brand cursor-pointer">
              <Search aria-hidden className="size-4" />
            </button>)}
          {campo("rua", "Rua", metade, { placeholder: "Rua Principal", autoComplete: "address-line1" })}
          {campo("numero", "Número", "col-span-2 sm:col-span-1", { placeholder: "123" })}
          {campo("complemento", "Complemento", "col-span-4 sm:col-span-5", { placeholder: "Apto 4B (opcional)", required: false, autoComplete: "address-line2" })}
          {campo("bairro", "Bairro", "col-span-6 sm:col-span-2", { placeholder: "Centro" })}
          {campo("cidade", "Cidade", "col-span-4 sm:col-span-2", { placeholder: "São Paulo", autoComplete: "address-level2" })}
          {campo("estado", "Estado", "col-span-2", { placeholder: "SP", autoComplete: "address-level1" })}
        </Secao>

        {estado.mensagem && !enviando && <p role="alert" className="mt-8 text-center text-sm text-brand">{estado.mensagem}</p>}

        <button type="submit" disabled={enviando}
          className="mt-10 h-14 w-full rounded-lg bg-brand hover:bg-brand/85 font-primary font-bold text-white shadow-lg shadow-brand/25 cursor-pointer disabled:cursor-wait disabled:opacity-70 transition-colors">
          {enviando ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#E5CFCD]">
        Já tem uma conta? <Link href={pedido ? "/login?pedido=1" : "/login"} className="font-bold text-[#FFB3AF] hover:underline">Entre aqui</Link>
      </p>
    </div>
  )
}

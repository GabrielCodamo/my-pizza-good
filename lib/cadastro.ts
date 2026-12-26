// Máscaras e validação do cadastro. Sem acesso ao banco: usado na tela e no servidor.

export const campos = [
  "nome", "email", "cpf", "telefone", "senha", "confirmarSenha",
  "cep", "rua", "numero", "complemento", "bairro", "cidade", "estado",
] as const

export type Campo = (typeof campos)[number]
export type DadosCadastro = Record<Campo, string>
export type ErrosCadastro = Partial<Record<Campo, string>>

export const camposEndereco = ["cep", "rua", "numero", "complemento", "bairro", "cidade", "estado"] as const satisfies readonly Campo[]

export const soNumeros = (texto: string) => texto.replace(/\D/g, "")

export const mascaras: Partial<Record<Campo, (texto: string) => string>> = {
  cpf: (texto) =>
    soNumeros(texto).slice(0, 11)
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3}\.\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, "$1-$2"),
  telefone: (texto) => {
    const numeros = soNumeros(texto).slice(0, 11)
    return numeros
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(numeros.length > 10 ? /(\d{5})(\d)/ : /(\d{4})(\d)/, "$1-$2")
  },
  cep: (texto) => soNumeros(texto).slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2"),
  estado: (texto) => texto.replace(/[^a-zA-Z]/g, "").slice(0, 2).toUpperCase(),
}

const ESTADOS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ")

function cpfValido(cpf: string) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1+$/.test(cpf)) return false
  const digito = (tamanho: number) => {
    let soma = 0
    for (let i = 0; i < tamanho; i++) soma += Number(cpf[i]) * (tamanho + 1 - i)
    return ((soma * 10) % 11) % 10
  }
  return digito(9) === Number(cpf[9]) && digito(10) === Number(cpf[10])
}

export function validarCadastro(dados: DadosCadastro) {
  const erros: ErrosCadastro = {}

  if (dados.nome.split(/\s+/).length < 2) erros.nome = "Digite nome e sobrenome."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) erros.email = "Digite um e-mail válido."
  if (!cpfValido(soNumeros(dados.cpf))) erros.cpf = "CPF inválido."
  if (!/^\d{10,11}$/.test(soNumeros(dados.telefone))) erros.telefone = "Digite o telefone com DDD."
  if (dados.senha.length < 8) erros.senha = "Use pelo menos 8 caracteres."
  if (dados.confirmarSenha !== dados.senha) erros.confirmarSenha = "As senhas não são iguais."
  if (soNumeros(dados.cep).length !== 8) erros.cep = "CEP inválido."
  if (!dados.rua) erros.rua = "Digite a rua."
  if (!dados.numero) erros.numero = "Digite o número."
  if (!dados.bairro) erros.bairro = "Digite o bairro."
  if (!dados.cidade) erros.cidade = "Digite a cidade."
  if (!ESTADOS.includes(dados.estado)) erros.estado = "UF inválida."

  for (const campo of campos) {
    if (dados[campo].length > 150) erros[campo] = "Texto muito longo."
  }
  return erros
}

// Mesmas regras do cadastro, só para os campos pedidos
export function validarCampos(dados: Partial<DadosCadastro>, usados: readonly Campo[]) {
  const vazio = Object.fromEntries(campos.map((campo) => [campo, ""])) as DadosCadastro
  const erros = validarCadastro({ ...vazio, ...dados })
  return Object.fromEntries(Object.entries(erros).filter(([campo]) => usados.includes(campo as Campo))) as ErrosCadastro
}

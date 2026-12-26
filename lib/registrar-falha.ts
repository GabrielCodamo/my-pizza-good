// Só a última linha: a mensagem completa do Prisma traz os dados da pessoa
export function registrarFalha(onde: string, erro: unknown) {
  console.error(`Falha no ${onde}:`, erro instanceof Error ? erro.message.trim().split("\n").at(-1) : "erro desconhecido")
}

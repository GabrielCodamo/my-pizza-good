import { PrismaPg } from "@prisma/adapter-pg"
import { conexaoSegura } from "@/lib/conexao"
import { Prisma, PrismaClient } from "@/lib/generated/prisma/client"

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; versaoPrisma?: string }

// Lista de tabelas e colunas do schema. Se ela mudar com o "npm run dev" aberto,
// o cliente guardado ficou velho e precisa ser recriado
const versao = JSON.stringify(
  Object.entries(Prisma).filter(([nome]) => nome === "ModelName" || nome.endsWith("ScalarFieldEnum")),
)

// Criado só no primeiro uso, para o build não precisar do banco
export function getPrisma() {
  if (globalForPrisma.prisma && globalForPrisma.versaoPrisma === versao) return globalForPrisma.prisma

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error("DATABASE_URL não configurada. Copie .env.example para .env e cole a URL do Neon.")
  }

  // Guardado no global para o hot reload não abrir uma conexão nova a cada edição
  globalForPrisma.versaoPrisma = versao
  globalForPrisma.prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: conexaoSegura(connectionString) }) })
  return globalForPrisma.prisma
}

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Categoria" AS ENUM ('SALGADA', 'DOCE', 'VEGANA');

-- CreateEnum
CREATE TYPE "Tamanho" AS ENUM ('P', 'M', 'G', 'GG');

-- CreateTable
CREATE TABLE "Pizza" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "categoria" "Categoria" NOT NULL,
    "fotoUrl" TEXT NOT NULL,
    "emPromocao" BOOLEAN NOT NULL DEFAULT false,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pizza_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PizzaTamanho" (
    "pizzaId" INTEGER NOT NULL,
    "tamanho" "Tamanho" NOT NULL,
    "precoCentavos" INTEGER NOT NULL,
    "precoPromocionalCentavos" INTEGER,

    CONSTRAINT "PizzaTamanho_pkey" PRIMARY KEY ("pizzaId","tamanho")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pizza_nome_key" ON "Pizza"("nome");

-- AddForeignKey
ALTER TABLE "PizzaTamanho" ADD CONSTRAINT "PizzaTamanho_pizzaId_fkey" FOREIGN KEY ("pizzaId") REFERENCES "Pizza"("id") ON DELETE CASCADE ON UPDATE CASCADE;


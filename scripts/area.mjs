// Liga o servidor da equipe (http://localhost:3001) ou do admin (http://localhost:3002)
// Roda junto com o "npm run dev" do cliente e usa o mesmo banco
import { createRequire } from "node:module"

const portas = { equipe: "3001", admin: "3002" }
const area = process.argv[2]
if (!portas[area]) throw new Error("Use: node scripts/area.mjs equipe (ou admin)")

process.env.AREA = area
const next = createRequire(import.meta.url).resolve("next/dist/bin/next")
process.argv = [process.argv[0], next, "dev", "-p", portas[area]]
await import("next/dist/bin/next")
